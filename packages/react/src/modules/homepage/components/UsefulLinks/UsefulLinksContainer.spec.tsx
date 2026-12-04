import { render, screen, waitFor, within } from '~/setup';
import { UsefulLinksContainer } from './UsefulLinksContainer';

const { toastSuccess } = vi.hoisted(() => ({ toastSuccess: vi.fn() }));

vi.mock('../../../../hooks', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../../hooks')>()),
  useToast: () => ({ success: toastSuccess }),
}));

// The MSW mock for /bookmark/api/v2/bookmarks
// (packages/config/src/msw/mocks/directory.ts) seeds 6 links, in a deliberately
// non-alphabetical order, in an in-memory store shared across tests in this
// file. Each test below claims a distinct seed item (Lumni, Ministère de
// l'Éducation Nationale and ONISEP, ids 1-3) to mutate/delete so tests stay
// order-independent.

const collator = new Intl.Collator('fr', {
  sensitivity: 'base',
  numeric: true,
});

/** Asserts the names are in alphabetical order (case/accent-insensitive). */
const expectSorted = (names: string[]) => {
  expect(names.length).toBeGreaterThan(1);
  expect(names).toEqual([...names].sort(collator.compare));
};

/** Link names as displayed in the manage modal table, top to bottom. */
const getModalLinkNames = (modal: HTMLElement) =>
  within(modal)
    .getAllByTestId(/^usefullinks-row-/)
    .map((row) => row.querySelector('td')?.textContent ?? '');

const openManageModal = async (user: ReturnType<typeof render>['user']) => {
  const editButton = await screen.findByTestId('usefullinks-button-edit');
  await user.click(editButton);
  return screen.findByRole('dialog', { name: 'Gérer les liens utiles' });
};

describe('UsefulLinksContainer', () => {
  beforeEach(() => toastSuccess.mockClear());

  it('shows the skeleton card until the links are loaded', async () => {
    render(<UsefulLinksContainer />);

    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
    expect(await screen.findByText('Lumni')).toBeInTheDocument();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it("affiche les liens existants de l'utilisateur", async () => {
    render(<UsefulLinksContainer />);

    expect(await screen.findByText('Lumni')).toBeInTheDocument();
  });

  it('affiche les liens triés par ordre alphabétique', async () => {
    render(<UsefulLinksContainer />);

    await screen.findByText('Lumni');
    // The MSW seed is deliberately unsorted. Compare against a sorted copy
    // rather than a fixed list, since other tests mutate the shared store.
    expectSorted(
      screen
        .getAllByTestId(/^usefullinks-link-/)
        .map((link) => link.textContent ?? ''),
    );
  });

  it('ajoute un nouveau lien de bout en bout', async () => {
    const { user } = render(<UsefulLinksContainer />);

    const manageModal = await openManageModal(user);
    await user.click(within(manageModal).getByTestId('usefullinks-button-add'));

    await screen.findByRole('dialog', {
      name: 'Ajouter un lien',
    });
    await user.type(
      screen.getByTestId('usefullinks-input-name'),
      'Nouveau lien E2E',
    );
    const urlInput = screen.getByTestId('usefullinks-input-url');
    await user.clear(urlInput);
    await user.type(urlInput, 'https://nouveau-lien.example.com');

    const save = screen.getByTestId('usefullinks-button-save');
    await waitFor(() => expect(save).not.toBeDisabled());
    await user.click(save);

    const reopenedManageModal = await screen.findByRole('dialog', {
      name: 'Gérer les liens utiles',
    });
    expect(
      within(reopenedManageModal).getByText('Nouveau lien E2E'),
    ).toBeInTheDocument();
    // The backend appends the new link last: it must still be sorted.
    expectSorted(getModalLinkNames(reopenedManageModal));
    expect(toastSuccess).toHaveBeenCalledWith('Le lien a bien été ajouté');

    await user.click(within(reopenedManageModal).getByLabelText('Close'));
    expect(await screen.findByText('Nouveau lien E2E')).toBeInTheDocument();
  });

  it('modifie un lien existant', async () => {
    const { user } = render(<UsefulLinksContainer />);

    const manageModal = await openManageModal(user);
    await user.click(
      within(manageModal).getByTestId('usefullinks-button-edit-3'),
    );

    await screen.findByRole('dialog', {
      name: 'Modifier un lien',
    });
    const nameInput = screen.getByTestId('usefullinks-input-name');
    await user.clear(nameInput);
    await user.type(nameInput, 'ONISEP modifié');

    const save = screen.getByTestId('usefullinks-button-save');
    await waitFor(() => expect(save).not.toBeDisabled());
    await user.click(save);

    const reopenedManageModal = await screen.findByRole('dialog', {
      name: 'Gérer les liens utiles',
    });
    expect(
      within(reopenedManageModal).getByText('ONISEP modifié'),
    ).toBeInTheDocument();
    expectSorted(getModalLinkNames(reopenedManageModal));
    expect(toastSuccess).toHaveBeenCalledWith('Le lien a bien été modifié');
  });

  it('supprime un lien immédiatement, sans confirmation', async () => {
    const { user } = render(<UsefulLinksContainer />);

    const manageModal = await openManageModal(user);
    const targetName = "Ministère de l'Éducation Nationale";
    expect(within(manageModal).getByText(targetName)).toBeInTheDocument();

    await user.click(
      within(manageModal).getByTestId('usefullinks-button-delete-2'),
    );

    expect(within(manageModal).queryByText(targetName)).not.toBeInTheDocument();
    await waitFor(() =>
      expect(toastSuccess).toHaveBeenCalledWith('Le lien a bien été supprimé'),
    );
  });

  it("annule le formulaire d'ajout sans enregistrer, retour à la modale de gestion", async () => {
    const { user } = render(<UsefulLinksContainer />);

    const manageModal = await openManageModal(user);
    await user.click(within(manageModal).getByTestId('usefullinks-button-add'));

    await screen.findByRole('dialog', {
      name: 'Ajouter un lien',
    });
    await user.click(screen.getByTestId('usefullinks-button-cancel'));

    expect(
      await screen.findByRole('dialog', { name: 'Gérer les liens utiles' }),
    ).toBeInTheDocument();
  });
});
