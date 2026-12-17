import { useState } from 'react';

import { odeServices, WorkspaceElement } from '@edifice.io/client';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useHasWorkflow, useToast, useUser } from 'src/hooks';
import { ModalBeta as Modal } from '../../../../components';
import NextcloudLogin from '../../../multimedia/Nextcloud/NextcloudLogin';
import { CreateDocumentModal } from './CreateDocumentModal';
import {
  CaptationToolType,
  DEFAULT_TOOLS,
  OfficeProvider,
  OfficeToolType,
  Tools,
  ToolsProps,
  ToolType,
} from './Tools';
import {
  buildLoolCreateUrl,
  buildNextcloudCreateUrl,
  getRecordExtension,
  isNextcloudCopyOf,
  NEXTCLOUD_CONNECTOR_APP,
  toNextcloudFileName,
} from './utils';

/** Extension of each record when its content type is not known. */
const RECORD_DEFAULT_EXTENSIONS: Record<CaptationToolType, string> = {
  video: 'mp4',
  audio: 'mp3',
};

export const LOOL_CREATE_DOCUMENT_WORKFLOW =
  'fr.openent.lool.controller.LoolController|createDocumentFromTemplate';

export const VIDEO_CAPTURE_WORKFLOW =
  'com.opendigitaleducation.video.controllers.VideoController|capture';

export const WORKSPACE_ADD_DOCUMENT_WORKFLOW =
  'org.entcore.workspace.controllers.WorkspaceController|addDocument';

export const NEXTCLOUD_VIEW_WORKFLOW =
  'fr.openent.nextcloud.controller.NextcloudController|view';

const TOOL_WORKFLOWS = [
  LOOL_CREATE_DOCUMENT_WORKFLOW,
  VIDEO_CAPTURE_WORKFLOW,
  WORKSPACE_ADD_DOCUMENT_WORKFLOW,
  NEXTCLOUD_VIEW_WORKFLOW,
];

const CAPTATION_TOOL_WORKFLOWS: Record<CaptationToolType, string> = {
  video: VIDEO_CAPTURE_WORKFLOW,
  audio: WORKSPACE_ADD_DOCUMENT_WORKFLOW,
};

const isOfficeTool = (tool: ToolType): tool is OfficeToolType =>
  tool === 'word' || tool === 'powerpoint' || tool === 'excel';

export interface ToolsContainerProps {
  /**
   * Tools to display, in order. Each tool is hidden without its right:
   * the office provider for office tools (see `officeProvider`), video
   * capture for video, workspace add document for audio.
   */
  tools?: ToolType[];
  /**
   * Service creating the office documents:
   * - `lool` (default): the LOOL connector, office tools need its creation right;
   * - `nextcloud`: Nextcloud, office tools need the Nextcloud connector
   *   application, and the header opens Nextcloud. The video and audio
   *   records are sent to Nextcloud once saved, then removed from the
   *   workspace once found in Nextcloud (they stay in the workspace documents
   *   added from applications otherwise): those tools also need the
   *   Nextcloud application right, and the user is asked to connect to
   *   Nextcloud (OAuth2) before recording when they are not.
   */
  officeProvider?: OfficeProvider;
  /** Callback invoked once a video or audio record has been saved. */
  onCaptationSaveSuccess?: ToolsProps['onCaptationSaveSuccess'];
}

export function ToolsContainer({
  tools = DEFAULT_TOOLS,
  officeProvider = 'lool',
  onCaptationSaveSuccess,
}: ToolsContainerProps) {
  const rights = useHasWorkflow(TOOL_WORKFLOWS) as
    | Record<string, boolean>
    | undefined;
  const { user } = useUser();
  const { t } = useTranslation();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [modalType, setModalType] = useState<OfficeToolType | null>(null);
  // Recording to open once the user is connected to Nextcloud
  const [pendingCaptation, setPendingCaptation] = useState<(() => void) | null>(
    null,
  );

  const isNextcloud = officeProvider === 'nextcloud';
  const userId = user?.userId;
  const nextcloudAddress = user?.apps.find(
    (app) => app.name === NEXTCLOUD_CONNECTOR_APP,
  )?.address;
  const canCreateOfficeDocument = isNextcloud
    ? !!nextcloudAddress
    : !!rights?.[LOOL_CREATE_DOCUMENT_WORKFLOW];
  // With Nextcloud, the records end up there: the user needs its right too
  const canStoreRecords = !isNextcloud || !!rights?.[NEXTCLOUD_VIEW_WORKFLOW];

  const visibleTools = tools.filter((tool) =>
    isOfficeTool(tool)
      ? canCreateOfficeDocument
      : canStoreRecords && !!rights?.[CAPTATION_TOOL_WORKFLOWS[tool]],
  );

  if (visibleTools.length === 0) return null;

  const handleCreate = (type: OfficeToolType, name: string) => {
    if (officeProvider === 'nextcloud') {
      const url =
        nextcloudAddress &&
        buildNextcloudCreateUrl(nextcloudAddress, type, name);
      if (url) window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      window.open(buildLoolCreateUrl(type, name), '_blank');
    }
    setModalType(null);
  };

  const handleSeeAllClick =
    isNextcloud && nextcloudAddress
      ? () => window.open(nextcloudAddress, '_blank', 'noopener,noreferrer')
      : undefined;

  // Same query as the Nextcloud tab of the media library
  const oauth2StatusQueryKey = ['nextcloud', 'oauth2-status', userId];

  const handleCaptationToolClick = async (
    _tool: CaptationToolType,
    open: () => void,
  ) => {
    if (!userId) return;
    try {
      const { connected } = await queryClient.fetchQuery({
        queryKey: oauth2StatusQueryKey,
        queryFn: () => odeServices.nextcloud().getOauth2Status(userId),
      });
      if (connected) {
        open();
      } else {
        setPendingCaptation(() => open);
      }
    } catch {
      toast.error(t('homepage.tools.nextcloud.unavailable'));
    }
  };

  const handleNextcloudConnected = () => {
    queryClient.invalidateQueries({ queryKey: oauth2StatusQueryKey });
    pendingCaptation?.();
    setPendingCaptation(null);
  };

  /**
   * Send a record to Nextcloud, then remove it from the workspace. The
   * Nextcloud module may report a copy that did not happen: the record is only
   * removed once found in Nextcloud, with its size. Throws when it could not
   * be sent, the record then stays in the workspace.
   */
  const sendRecordToNextcloud = async (
    tool: CaptationToolType,
    resource: WorkspaceElement,
  ) => {
    const id = resource._id;
    if (!userId || !id) throw new Error('nextcloud.send.error');
    const workspace = odeServices.workspace();
    const nextcloud = odeServices.nextcloud();

    // Nextcloud reads `/` in the name as folders and needs the extension
    // to open the file: rename the record first
    const { name } = await workspace.getDocumentProperties(id);
    const nextcloudName = toNextcloudFileName(
      name,
      getRecordExtension(resource.metadata?.['content-type']) ??
        RECORD_DEFAULT_EXTENSIONS[tool],
    );
    if (nextcloudName !== name) {
      await workspace.renameDocument(id, nextcloudName);
    }

    const { copied, failedIds } =
      await nextcloud.copyWorkspaceDocumentsToNextcloud(userId, [id]);
    if (failedIds.length > 0 || copied.length === 0) {
      throw new Error('nextcloud.send.error');
    }

    const size = copied[0].metadata?.size;
    const nextcloudFiles = await nextcloud.listDocuments(userId);
    const isInNextcloud = nextcloudFiles.some(
      (file) =>
        !file.isFolder &&
        isNextcloudCopyOf(file.name, nextcloudName) &&
        (size === undefined || file.size === size),
    );
    if (!isInNextcloud) throw new Error('nextcloud.send.error');

    try {
      await workspace.deleteFile([{ ...resource, _id: id }]);
    } catch (error) {
      // The record is in Nextcloud: keeping a copy in the workspace is no failure
      console.warn('[Tools] record sent to Nextcloud but not removed', error);
    }
  };

  const handleCaptationSaveSuccess = async (
    tool: CaptationToolType,
    resource: WorkspaceElement,
  ) => {
    if (isNextcloud) {
      try {
        await sendRecordToNextcloud(tool, resource);
        toast.success(t('homepage.tools.nextcloud.sent'));
      } catch {
        // The record is still in the user's workspace documents
        toast.error(t('homepage.tools.nextcloud.sendError'));
      }
    }
    onCaptationSaveSuccess?.(tool, resource);
  };

  return (
    <>
      <Tools
        tools={visibleTools}
        onOfficeToolClick={setModalType}
        onCaptationSaveSuccess={handleCaptationSaveSuccess}
        onSeeAllClick={handleSeeAllClick}
        onCaptationToolClick={
          isNextcloud ? handleCaptationToolClick : undefined
        }
        // With Nextcloud, the user is only told about the sending to Nextcloud
        showCaptationSuccessToast={!isNextcloud}
      />
      {pendingCaptation && (
        <Modal
          id="tools-nextcloud-login-modal"
          size="m"
          isOpen
          onModalClose={() => setPendingCaptation(null)}
        >
          <Modal.Header onModalClose={() => setPendingCaptation(null)}>
            {t('homepage.tools.nextcloud.login.title')}
          </Modal.Header>
          <Modal.Body>
            <NextcloudLogin
              onConnected={handleNextcloudConnected}
              description={t('homepage.tools.nextcloud.login.description')}
            />
          </Modal.Body>
        </Modal>
      )}
      {modalType && (
        <CreateDocumentModal
          defaultType={modalType}
          officeProvider={officeProvider}
          onClose={() => setModalType(null)}
          onCreate={handleCreate}
        />
      )}
    </>
  );
}

ToolsContainer.displayName = 'ToolsContainer';
