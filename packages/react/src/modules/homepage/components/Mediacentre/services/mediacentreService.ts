import { odeServices } from '@edifice.io/client';
import { MediacentreResource } from '../types';

interface MediacentreSignetDTO {
  _id: string;
  title: string;
  image?: string;
  link?: string;
  url?: string;
  plain_text?: string;
  /** Title set by the school when pinning the resource. */
  pinned_title?: string;
  /** Description set by the school when pinning the resource. */
  pinned_description?: string;
}

interface MediacentreFavoritesDTO {
  event: string;
  state: string;
  status: string;
  data: MediacentreSignetDTO[] | Record<string, never>;
}

interface MediacentrePublishedSignetDTO {
  id: string;
  title: string;
  image?: string;
  link: string;
  plain_text?: string[];
  /** `["Orientation"]` when the signet is flagged orientation, `["Signet"]` otherwise. */
  document_types?: string[];
}

interface MediacentrePublishedSignetsDTO {
  status: string;
  data?: {
    signets?: {
      resources?: MediacentrePublishedSignetDTO[];
    };
  };
}

const ORIENTATION_DOCUMENT_TYPE = 'orientation';

function toResource(signet: MediacentreSignetDTO): MediacentreResource {
  return {
    id: signet._id,
    title: signet.title,
    subtitle: signet.plain_text || undefined,
    href: signet.link || signet.url || '',
    imageUrl: signet.image || undefined,
  };
}

function pinToResource(signet: MediacentreSignetDTO): MediacentreResource {
  return {
    ...toResource(signet),
    title: signet.pinned_title || signet.title,
    subtitle: signet.pinned_description || signet.plain_text || undefined,
  };
}

function publishedSignetToResource(
  signet: MediacentrePublishedSignetDTO,
): MediacentreResource {
  return {
    id: signet.id,
    title: signet.title,
    subtitle: signet.plain_text?.join(', ') || undefined,
    href: signet.link,
    imageUrl: signet.image || undefined,
  };
}

/** Same rule as the Mediacentre application's "Orientation" filter. */
function isOrientationSignet(signet: MediacentrePublishedSignetDTO): boolean {
  return (signet.document_types ?? []).some((type) =>
    type.toLowerCase().includes(ORIENTATION_DOCUMENT_TYPE),
  );
}

/**
 * Creates a service for the homepage "Médiacentre" widget, on top of the
 * `mediacentre` backend module.
 *
 * Backend contract:
 * - `GET /mediacentre/favorites` returns `{ status, data }`. A user who never
 *   selected a favorite gets `data: {}` (state "initialization"), which is an
 *   empty list and not an error.
 * - `GET /mediacentre/structures/:structureId/pins` returns the resources
 *   pinned by a school, either as a plain array or wrapped in `{ status, data }`.
 * - `GET /mediacentre/signets` returns the published signets; the orientation
 *   ones are flagged by their `document_types`.
 * - `GET /mediacentre/resource/universalis` returns the Universalis resource
 *   when the user has access to it.
 *
 * @param baseURL The base URL for the mediacentre service API.
 */
export const createMediacentreService = (baseURL: string) => ({
  /**
   * Get the current user's favorite resources.
   */
  async getFavorites(): Promise<MediacentreResource[]> {
    const http = odeServices.http();
    const body = await http.get<MediacentreFavoritesDTO>(
      `${baseURL}/mediacentre/favorites`,
    );
    if (http.isResponseError() || body?.status !== 'ok') {
      throw new Error('mediacentre.favorites.fetch.error');
    }
    return Array.isArray(body.data) ? body.data.map(toResource) : [];
  },

  /**
   * Get the resources pinned by a school.
   * @param structureId The school's id.
   */
  async getPins(structureId: string): Promise<MediacentreResource[]> {
    const http = odeServices.http();
    const body = await http.get<
      MediacentreSignetDTO[] | MediacentreFavoritesDTO
    >(`${baseURL}/mediacentre/structures/${structureId}/pins`);
    if (http.isResponseError()) {
      throw new Error('mediacentre.pins.fetch.error');
    }
    if (Array.isArray(body)) {
      return body.map(pinToResource);
    }
    if (body?.status !== 'ok') {
      throw new Error('mediacentre.pins.fetch.error');
    }
    return Array.isArray(body.data) ? body.data.map(pinToResource) : [];
  },

  /**
   * Get the published signets flagged "Orientation".
   */
  async getOrientation(): Promise<MediacentreResource[]> {
    const http = odeServices.http();
    const body = await http.get<MediacentrePublishedSignetsDTO>(
      `${baseURL}/mediacentre/signets`,
    );
    if (http.isResponseError() || body?.status !== 'ok') {
      throw new Error('mediacentre.orientation.fetch.error');
    }
    const signets = body.data?.signets?.resources ?? [];
    return signets.filter(isOrientationSignet).map(publishedSignetToResource);
  },

  /**
   * Check whether the current user has access to the Universalis resource.
   * Any failure is treated as "no access", so the search stays hidden.
   */
  async hasUniversalis(): Promise<boolean> {
    const http = odeServices.http();
    const body = await http.get<unknown>(
      `${baseURL}/mediacentre/resource/universalis`,
    );
    return !http.isResponseError() && !!body;
  },
});

export const mediacentreService = createMediacentreService('');
