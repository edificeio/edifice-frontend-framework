import { IOdeServices } from '../services/OdeServices';
import { WorkspaceElement, WorkspaceVisibility } from '../workspace/interface';
import { NextcloudDocument, NextcloudDocumentResponse } from './interface';

/**
 * The backend returns each document's `path` as its full Nextcloud webdav path
 * (e.g. `/remote.php/dav/files/{userId}/Documents/`), but the `path` query
 * param of `listDocuments` expects a path relative to the user's root
 * (e.g. `/Documents/`). Strip the webdav/userId prefix so paths are
 * consistent for both directions.
 */

/** Strip the `/remote.php/dav/files/{userId}` webdav prefix from a raw path. */
function toRelativePath(rawPath: string, userId: string): string {
  const prefix = `/remote.php/dav/files/${userId}`;
  const relative = rawPath.startsWith(prefix)
    ? rawPath.slice(prefix.length)
    : rawPath;
  return decodeURIComponent(relative || '/');
}

function toNextcloudDocument(
  raw: NextcloudDocumentResponse,
  userId: string,
): NextcloudDocument {
  return {
    path: toRelativePath(raw.path, userId),
    name: decodeURIComponent(raw.displayname),
    ownerDisplayName: raw.ownerDisplayName,
    contentType: raw.contentType,
    size: raw.size,
    favorite: raw.favorite,
    etag: raw.etag,
    fileId: raw.fileId,
    isFolder: raw.isFolder,
    lastModified: raw.lastModified,
  };
}

export class NextcloudService {
  constructor(private context: IOdeServices) {}
  private get http() {
    return this.context.http();
  }

  /**
   * List a user's Nextcloud documents and folders at a given path.
   * @param userId - the id of the user whose files are listed.
   * @param path - path to list, relative to the user's Nextcloud root; root when omitted.
   */
  async listDocuments(
    userId: string,
    path?: string,
  ): Promise<NextcloudDocument[]> {
    const res = await this.http.get<{ data: NextcloudDocumentResponse[] }>(
      `/nextcloud/files/user/${userId}`,
      { queryParams: path ? { path } : undefined },
    );
    return res.data.map((raw) => toNextcloudDocument(raw, userId));
  }

  /**
   * Copy Nextcloud documents into the entcore workspace.
   * @param userId - the id of the user whose files are copied.
   * @param paths - paths of the documents to copy, relative to the user's Nextcloud root.
   * @param parentId - the workspace folder to copy into; user's root when omitted.
   * @param params.application - the application the documents are added from.
   * @param params.visibility - "protected" files the documents under the
   * documents added from applications, the way an upload does.
   */
  async copyDocumentToWorkspace(
    userId: string,
    paths: string[],
    parentId?: string,
    params?: {
      application?: string;
      visibility?: WorkspaceVisibility;
    },
  ): Promise<WorkspaceElement[]> {
    // Build the `path` query param manually: the backend reads repeated bare
    // `path=` keys (request.params().getAll("path")), but axios's default
    // array serialization would send `path[]=` instead, which the backend
    // doesn't recognize and rejects with a 400.
    const pathQuery = paths
      .map((path) => `path=${encodeURIComponent(path)}`)
      .join('&');
    const res = await this.http.put<{ data: (WorkspaceElement | null)[] }>(
      `/nextcloud/files/user/${userId}/copy/workspace?${pathQuery}`,
      undefined,
      {
        queryParams: {
          ...(parentId ? { parentId } : {}),
          ...(params?.application ? { application: params.application } : {}),
          ...(params?.visibility === 'protected' ? { protected: true } : {}),
        },
      },
    );
    return res.data.filter((doc): doc is WorkspaceElement => !!doc?._id);
  }

  /**
   * Copy entcore workspace documents to a user's Nextcloud. The documents
   * stay in the workspace.
   * @param userId - the id of the user who owns the documents.
   * @param ids - ids of the workspace documents to copy.
   * @param parentName - Nextcloud folder to copy them into, relative to the
   * user's root; root when omitted.
   * @returns the copied workspace documents, and the ids of the documents
   * that could not be copied.
   */
  async copyWorkspaceDocumentsToNextcloud(
    userId: string,
    ids: string[],
    parentName?: string,
  ): Promise<{ copied: WorkspaceElement[]; failedIds: string[] }> {
    // Repeated bare `id=` keys, as the backend reads request.params().getAll("id")
    const idQuery = ids.map((id) => `id=${encodeURIComponent(id)}`).join('&');
    const res = await this.http.put<{
      data?: ((WorkspaceElement & { id?: string; status?: string }) | null)[];
    }>(
      `/nextcloud/files/user/${userId}/workspace/copy/cloud?${idQuery}`,
      undefined,
      { queryParams: parentName ? { parentName } : undefined },
    );
    const results = res?.data ?? [];
    return {
      copied: results.filter(
        (result): result is WorkspaceElement & { status?: string } =>
          !!result?._id && result.status !== 'ko',
      ),
      failedIds: results
        .filter((result) => result?.status === 'ko')
        .map((result) => result?.id)
        .filter((id): id is string => !!id),
    };
  }

  /**
   * Create a folder in a user's Nextcloud.
   * @param userId - the id of the user who owns the Nextcloud.
   * @param path - path of the folder to create, relative to the user's Nextcloud root.
   */
  async createFolder(userId: string, path: string): Promise<void> {
    await this.http.post(
      `/nextcloud/files/user/${userId}/create/folder`,
      undefined,
      { queryParams: { path } },
    );
  }

  /**
   * Check whether a user has an active Nextcloud OAuth2 connection.
   * @param userId - the id of the user to check.
   */
  async getOauth2Status(userId: string): Promise<{ connected: boolean }> {
    return this.http.get<{ connected: boolean }>(
      `/nextcloud/user/${userId}/oauth2/status`,
    );
  }

  /**
   * Build the URL to download/preview a Nextcloud document.
   * There is no dedicated thumbnail endpoint on the backend, so this is also
   * used as an image preview source for image documents.
   * @param userId - the id of the user who owns the file.
   * @param doc - the document to build the URL for.
   */
  getFileUrl(userId: string, doc: NextcloudDocument): string {
    return `/nextcloud/files/user/${userId}/file/${encodeURIComponent(
      doc.name,
    )}/download?path=${encodeURIComponent(
      doc.path,
    )}&contentType=${encodeURIComponent(doc.contentType ?? '')}&isFolder=${
      doc.isFolder
    }`;
  }
}
