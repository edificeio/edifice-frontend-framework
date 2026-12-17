import { forwardRef, useImperativeHandle } from 'react';

import { WorkspaceElement } from '@edifice.io/client';

import { fireEvent, render, screen, waitFor } from '~/setup';

import { CaptationVideo } from './CaptationVideo';

const { save, toastSuccess, toastError, httpErrorToast } = vi.hoisted(() => ({
  save: vi.fn(),
  httpErrorToast: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
}));

vi.mock('../../../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../../../hooks')>()),
  useToast: () => ({ success: toastSuccess, error: toastError }),
  useHttpErrorToast: httpErrorToast,
}));

type RecorderStubProps = {
  onRecordUpdated?: (url?: string) => void;
  onNameChange?: (name: string) => void;
  onSuccess?: (resources: WorkspaceElement[]) => void;
  onError: (error: string) => void;
};

// The recorder needs real media devices: replace it by a stub that exposes
// the same ref API and lets the test drive its callbacks.
vi.mock('../../../../multimedia', () => ({
  VideoRecorder: forwardRef((props: RecorderStubProps, ref) => {
    useImperativeHandle(ref, () => ({ save: () => save(props) }));
    return (
      <>
        <button
          type="button"
          onClick={() => props.onRecordUpdated?.('blob:video')}
        >
          record
        </button>
        <button type="button" onClick={() => props.onNameChange?.('  ')}>
          clear name
        </button>
      </>
    );
  }),
}));

function setup(props: { showSuccessToast?: boolean } = {}) {
  const onClose = vi.fn();
  const onSaveSuccess = vi.fn();

  render(
    <CaptationVideo
      isOpen
      onClose={onClose}
      onSaveSuccess={onSaveSuccess}
      {...props}
    />,
  );
  fireEvent.click(screen.getByRole('button', { name: 'record' }));

  return { onClose, onSaveSuccess };
}

const saveButton = () => screen.getByTestId('captation-video-button-save');

describe('CaptationVideo', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('listens to backend upload errors only while saving', async () => {
    let resolveSave: (value?: unknown) => void = () => {};
    save.mockReturnValue(new Promise((resolve) => (resolveSave = resolve)));
    setup();

    expect(httpErrorToast).toHaveBeenLastCalledWith(
      expect.objectContaining({ active: false }),
    );

    fireEvent.click(saveButton());

    await waitFor(() =>
      expect(httpErrorToast).toHaveBeenLastCalledWith(
        expect.objectContaining({ active: true }),
      ),
    );

    resolveSave();

    await waitFor(() =>
      expect(httpErrorToast).toHaveBeenLastCalledWith(
        expect.objectContaining({ active: false }),
      ),
    );
  });

  it('closes with a success toast once the video is saved', async () => {
    const resource = { _id: 'video-id' } as WorkspaceElement;
    save.mockImplementation(async ({ onSuccess }: RecorderStubProps) =>
      onSuccess?.([resource]),
    );
    const { onClose, onSaveSuccess } = setup();

    fireEvent.click(saveButton());

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(onSaveSuccess).toHaveBeenCalledWith(resource);
    expect(toastSuccess).toHaveBeenCalled();
    expect(toastError).not.toHaveBeenCalled();
  });

  it('saves without a success toast when told so', async () => {
    const resource = { _id: 'video-id' } as WorkspaceElement;
    save.mockImplementation(async ({ onSuccess }: RecorderStubProps) =>
      onSuccess?.([resource]),
    );
    const { onClose, onSaveSuccess } = setup({ showSuccessToast: false });

    fireEvent.click(saveButton());

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(onSaveSuccess).toHaveBeenCalledWith(resource);
    expect(toastSuccess).not.toHaveBeenCalled();
  });

  it('shows an error toast and stays open when the upload fails', async () => {
    save.mockImplementation(async ({ onError }: RecorderStubProps) =>
      onError('Error while uploading video'),
    );
    const { onClose, onSaveSuccess } = setup();

    fireEvent.click(saveButton());

    await waitFor(() => expect(toastError).toHaveBeenCalled());
    expect(toastSuccess).not.toHaveBeenCalled();
    expect(onSaveSuccess).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    expect(saveButton()).toBeEnabled();
  });

  it('cannot save a video without a name', () => {
    setup();

    fireEvent.click(screen.getByRole('button', { name: 'clear name' }));

    expect(saveButton()).toBeDisabled();
  });

  describe('close confirmation', () => {
    const confirmModal = () =>
      screen.queryByTestId(
        'captation-video-close-confirm-modal-button-confirm',
      );

    it.each([
      [
        'the cancel button',
        () =>
          fireEvent.click(screen.getByTestId('captation-video-button-cancel')),
      ],
      [
        'the close button',
        () => fireEvent.click(screen.getByRole('button', { name: /close/i })),
      ],
      ['a click outside', () => fireEvent.mouseDown(document.body)],
      [
        'the Escape key',
        () => fireEvent.keyDown(window, { key: 'Escape', code: 'Escape' }),
      ],
    ])('asks for confirmation before closing on %s', (_, close) => {
      const { onClose } = setup();

      close();

      expect(confirmModal()).toBeInTheDocument();
      expect(onClose).not.toHaveBeenCalled();
    });

    it('closes the modal once the user confirms', () => {
      const { onClose } = setup();
      fireEvent.click(screen.getByTestId('captation-video-button-cancel'));

      fireEvent.mouseDown(confirmModal()!);
      fireEvent.click(confirmModal()!);

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('keeps the modal open when the user goes back to it', () => {
      const { onClose } = setup();
      fireEvent.click(screen.getByTestId('captation-video-button-cancel'));

      const back = screen.getByTestId(
        'captation-video-close-confirm-modal-button-cancel',
      );
      fireEvent.mouseDown(back);
      fireEvent.click(back);

      expect(confirmModal()).not.toBeInTheDocument();
      expect(onClose).not.toHaveBeenCalled();
      expect(
        screen.getByTestId('captation-video-button-save'),
      ).toBeInTheDocument();
    });
  });
});
