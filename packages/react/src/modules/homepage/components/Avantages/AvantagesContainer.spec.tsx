import { render, screen } from '~/setup';
import { AvantagesContainer } from './AvantagesContainer';

describe('AvantagesContainer', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lists the Nouvelle-Aquitaine benefits', () => {
    render(<AvantagesContainer />);

    for (const id of [
      'textbooks',
      'transport',
      'tutoring',
      'drivingLicence',
      'ter',
    ]) {
      const link = screen.getByTestId(`avantages-${id}-link`);
      expect(link.getAttribute('href')).toMatch(
        /^https:\/\/jeunes\.nouvelle-aquitaine\.fr\//,
      );
    }
  });

  it('opens the benefits site in a new tab', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);
    const { user } = render(<AvantagesContainer />);

    await user.click(screen.getByTestId('avantages-see-more-button'));

    expect(openSpy).toHaveBeenCalledWith(
      'https://jeunes.nouvelle-aquitaine.fr/',
      '_blank',
      'noopener,noreferrer',
    );
  });
});
