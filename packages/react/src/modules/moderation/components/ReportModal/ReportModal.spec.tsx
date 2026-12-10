import { fireEvent, render, screen, waitFor } from '~/setup';
import { ModerationApiError } from '../../services/api/moderationService';
import type { OpenReportOptions } from '../../types';
import { ReportModal } from './ReportModal';

const { createCase } = vi.hoisted(() => ({ createCase: vi.fn() }));

vi.mock('../../services/api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../services/api')>()),
  moderationService: { createCase },
}));

const PATH = '/conversation/messages/m1';

function renderModal(options: Partial<OpenReportOptions> = {}) {
  const onClose = vi.fn();
  const onSuccess = vi.fn();
  const utils = render(
    <ReportModal
      isOpen
      options={{ module: 'conversation', path: PATH, onSuccess, ...options }}
      onClose={onClose}
    />,
  );
  return { ...utils, onClose, onSuccess };
}

async function goToForm(user: ReturnType<typeof renderModal>['user']) {
  await user.click(screen.getByTestId('common-moderation-button-next'));
}

async function fillAndSubmit(
  user: ReturnType<typeof renderModal>['user'],
  comment = 'Ce message est blessant',
) {
  await goToForm(user);
  await user.click(screen.getByLabelText('Harcèlement'));
  await user.type(
    screen.getByTestId('common-moderation-input-comment'),
    comment,
  );
  await user.click(screen.getByTestId('common-moderation-button-submit'));
}

describe('ReportModal', () => {
  beforeEach(() => {
    const portal = document.createElement('div');
    portal.id = 'portal';
    document.body.appendChild(portal);
  });

  afterEach(() => {
    document.getElementById('portal')?.remove();
  });

  it('renders in the shared #portal element, like the other modals', () => {
    renderModal();

    expect(document.getElementById('portal')).toContainElement(
      screen.getByText('Signaler le message'),
    );
  });

  describe('warning step', () => {
    it('shows the title matching the module', () => {
      renderModal();

      expect(screen.getByText('Signaler le message')).toBeInTheDocument();
    });

    it('falls back to a generic title for an unknown module', () => {
      renderModal({ module: 'wiki' });

      expect(screen.getByText('Signaler le contenu')).toBeInTheDocument();
    });

    it('highlights the catchphrase key words', () => {
      renderModal();

      expect(screen.getByText('protéger les gens').tagName).toBe('STRONG');
    });

    it('shows the envelope as a decorative image', () => {
      renderModal();

      // Decorative: hidden from assistive technologies, the text says it all.
      // An image with an empty alt has the "presentation" role.
      expect(screen.getByRole('presentation')).toHaveAttribute('alt', '');
    });

    it('names the author who will not know who reported', () => {
      renderModal({ author: 'LINDO Chloé' });

      expect(
        screen.getByText(/^LINDO Chloé ne saura pas qui l'a signalé/),
      ).toBeInTheDocument();
    });

    it('uses a generic sentence without author', () => {
      renderModal();

      expect(
        screen.getByText(/^L'auteur du contenu ne saura pas qui l'a signalé/),
      ).toBeInTheDocument();
    });

    it('closes on cancel', async () => {
      const { user, onClose } = renderModal();

      await user.click(screen.getByTestId('common-moderation-button-cancel'));

      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('form step', () => {
    it('moves the keyboard focus to the first reason', async () => {
      const { user } = renderModal();

      screen.getByTestId('common-moderation-button-next').focus();
      await user.keyboard('{Enter}');

      await waitFor(() =>
        expect(
          screen.getByTestId('common-moderation-input-reason-fake-news'),
        ).toHaveFocus(),
      );
    });

    it('lists the reasons in order with none selected', async () => {
      const { user } = renderModal();

      await goToForm(user);

      const radios = screen.getAllByRole('radio');
      expect(radios.map((radio) => radio.getAttribute('value'))).toEqual([
        'FAKE_NEWS',
        'HARASSMENT',
        'NUDITY',
        'HATRED',
        'VIOLENT_SCORNFUL',
        'OTHER',
      ]);
      radios.forEach((radio) => expect(radio).not.toBeChecked());
    });

    it('names the reasons group for assistive technologies', async () => {
      const { user } = renderModal();

      await goToForm(user);

      expect(
        screen.getByRole('radiogroup', { name: 'Motif du signalement' }),
      ).toBeInTheDocument();
    });

    it('enables the submit button once a reason is selected', async () => {
      const { user } = renderModal();
      await goToForm(user);
      const submit = screen.getByTestId('common-moderation-button-submit');

      expect(submit).toBeDisabled();
      await user.click(screen.getByLabelText('Harcèlement'));
      expect(submit).toBeEnabled();
    });

    it('limits the comment to 250 characters', async () => {
      const { user } = renderModal();

      await goToForm(user);

      expect(
        screen.getByTestId('common-moderation-input-comment'),
      ).toHaveAttribute('maxLength', '250');
    });
  });

  describe('submission', () => {
    it('sends the report, then closes and notifies the caller', async () => {
      createCase.mockResolvedValue({ id: 'case-1' });
      const { user, onClose, onSuccess } = renderModal();

      await fillAndSubmit(user);

      await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
      expect(createCase).toHaveBeenCalledWith({
        module: 'conversation',
        path: PATH,
        reason: 'HARASSMENT',
        comment: 'Ce message est blessant',
      });
      expect(onSuccess).toHaveBeenCalledWith({ caseId: 'case-1' });
    });

    it('closes without notifying the caller when already reported', async () => {
      createCase.mockRejectedValue(
        new ModerationApiError(409, 'case.already.exists'),
      );
      const { user, onClose, onSuccess } = renderModal();

      await fillAndSubmit(user);

      await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
      expect(onSuccess).not.toHaveBeenCalled();
    });

    it('stays open with the form filled on error', async () => {
      createCase.mockRejectedValue(new ModerationApiError(502));
      const { user, onClose, onSuccess } = renderModal();

      await fillAndSubmit(user, 'Mon commentaire');

      await waitFor(() =>
        expect(
          screen.getByTestId('common-moderation-button-submit'),
        ).toBeEnabled(),
      );
      expect(onClose).not.toHaveBeenCalled();
      expect(onSuccess).not.toHaveBeenCalled();
      expect(screen.getByTestId('common-moderation-input-comment')).toHaveValue(
        'Mon commentaire',
      );
    });

    it('sends a single report on double click', async () => {
      createCase.mockReturnValue(new Promise(() => {}));
      const { user } = renderModal();
      await goToForm(user);
      await user.click(screen.getByLabelText('Harcèlement'));

      await user.dblClick(
        screen.getByTestId('common-moderation-button-submit'),
      );

      await waitFor(() => expect(createCase).toHaveBeenCalledTimes(1));
    });

    it('cannot be closed while the report is being sent', async () => {
      createCase.mockReturnValue(new Promise(() => {}));
      const { user, onClose } = renderModal();
      await goToForm(user);
      await user.click(screen.getByLabelText('Harcèlement'));
      await user.click(screen.getByTestId('common-moderation-button-submit'));
      await waitFor(() => expect(createCase).toHaveBeenCalled());

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(onClose).not.toHaveBeenCalled();
    });
  });
});
