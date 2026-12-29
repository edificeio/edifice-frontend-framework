import { render, screen } from '~/setup';
import ModeratedContentModal from './ModeratedContentModal';

describe('ModeratedContentModal', () => {
  it('falls back to generic texts for an app without its own ones', () => {
    render(
      <ModeratedContentModal
        isOpen
        content={{ appCode: 'blog', uri: '/blog#/view/1' }}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByRole('dialog')).toHaveTextContent('Signaler un contenu');
    expect(
      screen.getByRole('button', { name: 'Afficher le contenu' }),
    ).toBeInTheDocument();
  });
});
