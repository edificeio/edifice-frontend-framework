import { odeServices } from '@edifice.io/client';
import { fireEvent, render, screen, waitFor } from '~/setup';
import { useHasWorkflow, useToast, useUser } from 'src/hooks';
import {
  LOOL_CREATE_DOCUMENT_WORKFLOW,
  NEXTCLOUD_VIEW_WORKFLOW,
  ToolsContainer,
  VIDEO_CAPTURE_WORKFLOW,
  WORKSPACE_ADD_DOCUMENT_WORKFLOW,
} from './ToolsContainer';
import {
  buildLoolCreateUrl,
  buildNextcloudCreateUrl,
  getRecordExtension,
  isNextcloudCopyOf,
  toNextcloudFileName,
} from './utils';

vi.mock('src/hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('src/hooks')>()),
  useHasWorkflow: vi.fn(),
  useUser: vi.fn(),
  useToast: vi.fn(),
}));

// The recording modals need a camera: a fake one saves a record on click.
vi.mock('../Captation/CaptationVideo/CaptationVideo', () => ({
  CaptationVideo: ({
    isOpen,
    onSaveSuccess,
    showSuccessToast,
  }: {
    isOpen: boolean;
    onSaveSuccess?: (resource: { _id: string }) => void;
    showSuccessToast?: boolean;
  }) =>
    isOpen ? (
      <button
        type="button"
        data-testid="fake-video-save"
        data-show-success-toast={String(showSuccessToast)}
        onClick={() => onSaveSuccess?.({ _id: 'video-doc' })}
      />
    ) : null,
}));

const toastMock = { success: vi.fn(), error: vi.fn() };

const NEXTCLOUD_ADDRESS =
  'https://documents.example.com/index.php/apps/user_oidc/login/1?redirectUrl=https://documents.example.com/index.php/apps/files/files';

const mockApps = (apps: { name: string; address: string }[] = []) =>
  vi.mocked(useUser).mockReturnValue({
    user: { userId: 'user-1', apps },
  } as unknown as ReturnType<typeof useUser>);

beforeEach(() => {
  mockApps();
  vi.mocked(useToast).mockReturnValue(
    toastMock as unknown as ReturnType<typeof useToast>,
  );
  toastMock.success.mockClear();
  toastMock.error.mockClear();
});

const mockRights = ({
  office = true,
  video = true,
  audio = true,
  nextcloud = true,
}) =>
  vi.mocked(useHasWorkflow).mockReturnValue({
    [LOOL_CREATE_DOCUMENT_WORKFLOW]: office,
    [VIDEO_CAPTURE_WORKFLOW]: video,
    [WORKSPACE_ADD_DOCUMENT_WORKFLOW]: audio,
    [NEXTCLOUD_VIEW_WORKFLOW]: nextcloud,
  });

describe('buildLoolCreateUrl', () => {
  it('builds the LOOL creation URL with the file extension', () => {
    expect(buildLoolCreateUrl('excel', ' My sheet ')).toBe(
      '/lool/document?type=xlsx&name=My+sheet&protected=false',
    );
  });

  it('removes characters forbidden in document names', () => {
    expect(buildLoolCreateUrl('word', 'a/b\\c<d>e|f')).toBe(
      '/lool/document?type=docx&name=abcdef&protected=false',
    );
  });
});

describe('buildNextcloudCreateUrl', () => {
  it('keeps the OIDC login and redirects to the document creation', () => {
    const url = buildNextcloudCreateUrl(
      NEXTCLOUD_ADDRESS,
      'word',
      ' My/doc 2027 ',
    );

    expect(url).toBe(
      `https://documents.example.com/index.php/apps/user_oidc/login/1?redirectUrl=${encodeURIComponent(
        '/index.php/apps/edifice_documents/create?type=word&name=Mydoc%202027',
      )}`,
    );
  });

  it('returns undefined when the address has no redirectUrl', () => {
    expect(
      buildNextcloudCreateUrl(
        'https://documents.example.com',
        'excel',
        'Sheet',
      ),
    ).toBeUndefined();
  });
});

describe('toNextcloudFileName', () => {
  it('replaces the folder separators of a name', () => {
    expect(
      toNextcloudFileName('Enregistrement vidéo 17/12/2026 20 23.mp4', 'mp4'),
    ).toBe('Enregistrement vidéo 17-12-2026 20 23.mp4');
    expect(toNextcloudFileName('a\\b.mp3', 'mp3')).toBe('a-b.mp3');
  });

  it('adds the extension when missing', () => {
    expect(
      toNextcloudFileName('Enregistrement audio  17/12/2026 20 33', 'mp3'),
    ).toBe('Enregistrement audio  17-12-2026 20 33.mp3');
  });

  it('keeps a valid name', () => {
    expect(toNextcloudFileName('Record.MP3', 'mp3')).toBe('Record.MP3');
    expect(toNextcloudFileName('Record')).toBe('Record');
  });
});

describe('getRecordExtension', () => {
  it('maps the record content types', () => {
    expect(getRecordExtension('audio/mp3')).toBe('mp3');
    expect(getRecordExtension('video/mp4')).toBe('mp4');
    expect(getRecordExtension('application/pdf')).toBeUndefined();
    expect(getRecordExtension()).toBeUndefined();
  });
});

describe('isNextcloudCopyOf', () => {
  it('matches the name and the names Nextcloud gives to duplicates', () => {
    expect(isNextcloudCopyOf('Record.mp3', 'Record.mp3')).toBe(true);
    expect(isNextcloudCopyOf('Record (2).mp3', 'Record.mp3')).toBe(true);
    expect(isNextcloudCopyOf('Record 2.mp3', 'Record.mp3')).toBe(false);
    expect(isNextcloudCopyOf('Other.mp3', 'Record.mp3')).toBe(false);
  });
});

describe('ToolsContainer', () => {
  const testIds = () =>
    screen
      .queryAllByRole('button')
      .map((button) => button.getAttribute('data-testid'));

  it('shows every tool with all rights', () => {
    mockRights({});
    render(<ToolsContainer />);

    expect(testIds()).toHaveLength(5);
  });

  it('hides office tools without the LOOL creation right', () => {
    mockRights({ office: false });
    render(<ToolsContainer />);

    expect(testIds()).toEqual([
      'homepage-tools-video-button',
      'homepage-tools-audio-button',
    ]);
  });

  it('hides each captation tool without its right', () => {
    mockRights({ office: false, video: false });
    render(<ToolsContainer />);

    expect(testIds()).toEqual(['homepage-tools-audio-button']);
  });

  it('renders nothing while the rights are loading', () => {
    vi.mocked(useHasWorkflow).mockReturnValue(undefined);
    render(<ToolsContainer />);

    expect(testIds()).toEqual([]);
  });

  it('renders nothing without any right', () => {
    mockRights({ office: false, video: false, audio: false });
    render(<ToolsContainer />);

    expect(testIds()).toEqual([]);
  });

  it('opens the creation modal then the document in a new tab', () => {
    mockRights({});
    const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);
    render(<ToolsContainer />);

    fireEvent.click(screen.getByTestId('homepage-tools-powerpoint-button'));
    const createButton = screen.getByTestId(
      'homepage-tools-create-document-create-button',
    );
    expect(createButton).toBeDisabled();

    fireEvent.change(
      screen.getByTestId('homepage-tools-create-document-name-input'),
      { target: { value: 'Slides' } },
    );
    fireEvent.click(createButton);

    expect(openSpy).toHaveBeenCalledWith(
      buildLoolCreateUrl('powerpoint', 'Slides'),
      '_blank',
    );
    expect(
      screen.queryByTestId('homepage-tools-create-document-create-button'),
    ).toBeNull();
    openSpy.mockRestore();
  });

  describe('with the Nextcloud office provider', () => {
    const nextcloudApp = {
      name: 'nextcloud-files-connector',
      address: NEXTCLOUD_ADDRESS,
    };

    it('shows office tools with the Nextcloud connector, whatever the LOOL right', () => {
      mockRights({ office: false, video: false, audio: false });
      mockApps([nextcloudApp]);
      render(<ToolsContainer officeProvider="nextcloud" />);

      expect(testIds()).toEqual([
        'homepage-tools-see-all-button',
        'homepage-tools-word-button',
        'homepage-tools-powerpoint-button',
        'homepage-tools-excel-button',
      ]);
    });

    it('hides office tools without the Nextcloud connector', () => {
      mockRights({ video: false, audio: false });
      render(<ToolsContainer officeProvider="nextcloud" />);

      expect(testIds()).toEqual([]);
    });

    it('creates the document in Nextcloud, in a new tab', () => {
      mockRights({});
      mockApps([nextcloudApp]);
      const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);
      render(<ToolsContainer officeProvider="nextcloud" />);

      fireEvent.click(screen.getByTestId('homepage-tools-excel-button'));
      expect(
        screen.getByText(
          'Avec Nextcloud, vous pouvez créer différents types de fichiers :',
        ),
      ).toBeInTheDocument();
      fireEvent.change(
        screen.getByTestId('homepage-tools-create-document-name-input'),
        { target: { value: 'Budget' } },
      );
      fireEvent.click(
        screen.getByTestId('homepage-tools-create-document-create-button'),
      );

      expect(openSpy).toHaveBeenCalledWith(
        buildNextcloudCreateUrl(NEXTCLOUD_ADDRESS, 'excel', 'Budget'),
        '_blank',
        'noopener,noreferrer',
      );
      openSpy.mockRestore();
    });

    it('opens Nextcloud from the header', () => {
      mockRights({});
      mockApps([nextcloudApp]);
      const openSpy = vi.spyOn(window, 'open').mockReturnValue(null);
      render(<ToolsContainer officeProvider="nextcloud" />);

      fireEvent.click(screen.getByTestId('homepage-tools-see-all-button'));

      expect(openSpy).toHaveBeenCalledWith(
        NEXTCLOUD_ADDRESS,
        '_blank',
        'noopener,noreferrer',
      );
      openSpy.mockRestore();
    });
  });

  it('has no header action with the LOOL office provider', () => {
    mockRights({});
    mockApps([
      { name: 'nextcloud-files-connector', address: NEXTCLOUD_ADDRESS },
    ]);
    render(<ToolsContainer />);

    expect(
      screen.queryByTestId('homepage-tools-see-all-button'),
    ).not.toBeInTheDocument();
  });

  describe('records with the Nextcloud office provider', () => {
    const nextcloudApp = {
      name: 'nextcloud-files-connector',
      address: NEXTCLOUD_ADDRESS,
    };
    const nextcloudMock = {
      getOauth2Status: vi.fn(),
      copyWorkspaceDocumentsToNextcloud: vi.fn(),
      listDocuments: vi.fn(),
    };
    const workspaceMock = {
      getDocumentProperties: vi.fn(),
      renameDocument: vi.fn(),
      deleteFile: vi.fn(),
    };
    const copiedRecord = { _id: 'video-doc', metadata: { size: 10 } };
    const nextcloudRecord = {
      path: '/Record.mp4',
      name: 'Record.mp4',
      size: 10,
      isFolder: false,
    };

    beforeEach(() => {
      mockApps([nextcloudApp]);
      nextcloudMock.getOauth2Status.mockReset();
      nextcloudMock.copyWorkspaceDocumentsToNextcloud.mockReset();
      vi.spyOn(odeServices, 'nextcloud').mockReturnValue(
        nextcloudMock as unknown as ReturnType<typeof odeServices.nextcloud>,
      );
      workspaceMock.getDocumentProperties.mockReset();
      workspaceMock.renameDocument.mockReset();
      workspaceMock.deleteFile.mockReset();
      nextcloudMock.listDocuments.mockReset();
      nextcloudMock.listDocuments.mockResolvedValue([nextcloudRecord]);
      workspaceMock.getDocumentProperties.mockResolvedValue({
        _id: 'video-doc',
        name: 'Record.mp4',
      });
      vi.spyOn(odeServices, 'workspace').mockReturnValue(
        workspaceMock as unknown as ReturnType<typeof odeServices.workspace>,
      );
    });

    afterEach(() => vi.restoreAllMocks());

    it('hides video and audio without the Nextcloud right', () => {
      mockRights({ office: false, nextcloud: false });
      render(<ToolsContainer officeProvider="nextcloud" />);

      expect(
        screen.queryByTestId('homepage-tools-video-button'),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByTestId('homepage-tools-audio-button'),
      ).not.toBeInTheDocument();
    });

    it('asks a user not connected to Nextcloud to connect before recording', async () => {
      mockRights({});
      nextcloudMock.getOauth2Status.mockResolvedValue({ connected: false });
      render(<ToolsContainer officeProvider="nextcloud" />);

      fireEvent.click(screen.getByTestId('homepage-tools-video-button'));

      expect(
        await screen.findByRole('button', { name: 'nextcloud.auth.connect' }),
      ).toBeInTheDocument();
      expect(screen.queryByTestId('fake-video-save')).not.toBeInTheDocument();
    });

    it('opens the recording of a connected user and copies the record to Nextcloud', async () => {
      mockRights({});
      nextcloudMock.getOauth2Status.mockResolvedValue({ connected: true });
      nextcloudMock.copyWorkspaceDocumentsToNextcloud.mockResolvedValue({
        copied: [copiedRecord],
        failedIds: [],
      });
      render(<ToolsContainer officeProvider="nextcloud" />);

      fireEvent.click(screen.getByTestId('homepage-tools-video-button'));
      fireEvent.click(await screen.findByTestId('fake-video-save'));

      await waitFor(() =>
        expect(
          nextcloudMock.copyWorkspaceDocumentsToNextcloud,
        ).toHaveBeenCalledWith('user-1', ['video-doc']),
      );
      await waitFor(() => expect(toastMock.success).toHaveBeenCalled());
      expect(toastMock.error).not.toHaveBeenCalled();
      expect(workspaceMock.deleteFile).toHaveBeenCalledWith([
        expect.objectContaining({ _id: 'video-doc' }),
      ]);
    });

    it('warns that the record stayed in the workspace when the copy fails', async () => {
      mockRights({});
      nextcloudMock.getOauth2Status.mockResolvedValue({ connected: true });
      nextcloudMock.copyWorkspaceDocumentsToNextcloud.mockResolvedValue({
        copied: [],
        failedIds: ['video-doc'],
      });
      render(<ToolsContainer officeProvider="nextcloud" />);

      fireEvent.click(screen.getByTestId('homepage-tools-video-button'));
      fireEvent.click(await screen.findByTestId('fake-video-save'));

      await waitFor(() => expect(toastMock.error).toHaveBeenCalled());
      expect(toastMock.success).not.toHaveBeenCalled();
      expect(workspaceMock.deleteFile).not.toHaveBeenCalled();
    });

    it('renames a record whose name has slashes before copying it', async () => {
      mockRights({});
      nextcloudMock.getOauth2Status.mockResolvedValue({ connected: true });
      nextcloudMock.copyWorkspaceDocumentsToNextcloud.mockResolvedValue({
        copied: [copiedRecord],
        failedIds: [],
      });
      workspaceMock.getDocumentProperties.mockResolvedValue({
        _id: 'video-doc',
        name: 'Enregistrement vidéo 17/12/2026 20 23.mp4',
      });
      nextcloudMock.listDocuments.mockResolvedValue([
        {
          ...nextcloudRecord,
          name: 'Enregistrement vidéo 17-12-2026 20 23 (1).mp4',
        },
      ]);
      render(<ToolsContainer officeProvider="nextcloud" />);

      fireEvent.click(screen.getByTestId('homepage-tools-video-button'));
      fireEvent.click(await screen.findByTestId('fake-video-save'));

      await waitFor(() =>
        expect(
          nextcloudMock.copyWorkspaceDocumentsToNextcloud,
        ).toHaveBeenCalled(),
      );
      expect(workspaceMock.renameDocument).toHaveBeenCalledWith(
        'video-doc',
        'Enregistrement vidéo 17-12-2026 20 23.mp4',
      );
      expect(
        workspaceMock.renameDocument.mock.invocationCallOrder[0],
      ).toBeLessThan(
        nextcloudMock.copyWorkspaceDocumentsToNextcloud.mock
          .invocationCallOrder[0],
      );
    });

    it('does not rename a record with a valid name', async () => {
      mockRights({});
      nextcloudMock.getOauth2Status.mockResolvedValue({ connected: true });
      nextcloudMock.copyWorkspaceDocumentsToNextcloud.mockResolvedValue({
        copied: [copiedRecord],
        failedIds: [],
      });
      render(<ToolsContainer officeProvider="nextcloud" />);

      fireEvent.click(screen.getByTestId('homepage-tools-video-button'));
      fireEvent.click(await screen.findByTestId('fake-video-save'));

      await waitFor(() =>
        expect(
          nextcloudMock.copyWorkspaceDocumentsToNextcloud,
        ).toHaveBeenCalled(),
      );
      expect(workspaceMock.renameDocument).not.toHaveBeenCalled();
    });

    it('does not copy a record it could not rename', async () => {
      mockRights({});
      nextcloudMock.getOauth2Status.mockResolvedValue({ connected: true });
      workspaceMock.getDocumentProperties.mockResolvedValue({
        _id: 'video-doc',
        name: 'Record 17/12.mp4',
      });
      workspaceMock.renameDocument.mockRejectedValue(
        new Error('folders.errors.duplicate'),
      );
      render(<ToolsContainer officeProvider="nextcloud" />);

      fireEvent.click(screen.getByTestId('homepage-tools-video-button'));
      fireEvent.click(await screen.findByTestId('fake-video-save'));

      await waitFor(() => expect(toastMock.error).toHaveBeenCalled());
      expect(
        nextcloudMock.copyWorkspaceDocumentsToNextcloud,
      ).not.toHaveBeenCalled();
    });

    it('adds the missing extension of a record', async () => {
      mockRights({});
      nextcloudMock.getOauth2Status.mockResolvedValue({ connected: true });
      nextcloudMock.copyWorkspaceDocumentsToNextcloud.mockResolvedValue({
        copied: [copiedRecord],
        failedIds: [],
      });
      workspaceMock.getDocumentProperties.mockResolvedValue({
        _id: 'video-doc',
        name: 'Record',
      });
      render(<ToolsContainer officeProvider="nextcloud" />);

      fireEvent.click(screen.getByTestId('homepage-tools-video-button'));
      fireEvent.click(await screen.findByTestId('fake-video-save'));

      await waitFor(() => expect(toastMock.success).toHaveBeenCalled());
      expect(workspaceMock.renameDocument).toHaveBeenCalledWith(
        'video-doc',
        'Record.mp4',
      );
    });

    it('keeps the record in the workspace when it is not found in Nextcloud', async () => {
      mockRights({});
      nextcloudMock.getOauth2Status.mockResolvedValue({ connected: true });
      nextcloudMock.copyWorkspaceDocumentsToNextcloud.mockResolvedValue({
        copied: [copiedRecord],
        failedIds: [],
      });
      // Reported as copied, but missing (or truncated) in Nextcloud
      nextcloudMock.listDocuments.mockResolvedValue([
        { ...nextcloudRecord, size: 3 },
      ]);
      render(<ToolsContainer officeProvider="nextcloud" />);

      fireEvent.click(screen.getByTestId('homepage-tools-video-button'));
      fireEvent.click(await screen.findByTestId('fake-video-save'));

      await waitFor(() => expect(toastMock.error).toHaveBeenCalled());
      expect(workspaceMock.deleteFile).not.toHaveBeenCalled();
    });

    it('reports the sending even when the record cannot be removed from the workspace', async () => {
      mockRights({});
      nextcloudMock.getOauth2Status.mockResolvedValue({ connected: true });
      nextcloudMock.copyWorkspaceDocumentsToNextcloud.mockResolvedValue({
        copied: [copiedRecord],
        failedIds: [],
      });
      workspaceMock.deleteFile.mockRejectedValue(new Error('forbidden'));
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      render(<ToolsContainer officeProvider="nextcloud" />);

      fireEvent.click(screen.getByTestId('homepage-tools-video-button'));
      fireEvent.click(await screen.findByTestId('fake-video-save'));

      await waitFor(() => expect(toastMock.success).toHaveBeenCalled());
      expect(toastMock.error).not.toHaveBeenCalled();
    });

    it("hides the recording's own success toast", async () => {
      mockRights({});
      nextcloudMock.getOauth2Status.mockResolvedValue({ connected: true });
      render(<ToolsContainer officeProvider="nextcloud" />);

      fireEvent.click(screen.getByTestId('homepage-tools-video-button'));

      expect(await screen.findByTestId('fake-video-save')).toHaveAttribute(
        'data-show-success-toast',
        'false',
      );
    });

    it('keeps the records in the workspace with the LOOL office provider', async () => {
      mockRights({});
      render(<ToolsContainer />);

      fireEvent.click(screen.getByTestId('homepage-tools-video-button'));
      expect(await screen.findByTestId('fake-video-save')).toHaveAttribute(
        'data-show-success-toast',
        'true',
      );
      fireEvent.click(await screen.findByTestId('fake-video-save'));

      expect(nextcloudMock.getOauth2Status).not.toHaveBeenCalled();
      expect(
        nextcloudMock.copyWorkspaceDocumentsToNextcloud,
      ).not.toHaveBeenCalled();
    });
  });
});
