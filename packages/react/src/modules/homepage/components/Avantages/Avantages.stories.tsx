import imgCommunities from '@edifice.io/bootstrap/dist/images/homepage/illu-communities.svg';
import imgEdumalin from '@edifice.io/bootstrap/dist/images/homepage/illu-edumalin.png';
import imgQwant from '@edifice.io/bootstrap/dist/images/homepage/illu-qwant.png';
import imgUniversalis from '@edifice.io/bootstrap/dist/images/homepage/illu-universalis.png';
import { Meta, StoryObj } from '@storybook/react-vite';
import Avantages from './Avantages';
import { AvantagesItem } from './types';

const meta: Meta<typeof Avantages> = {
  title: 'Modules/Homepage/Avantages',
  component: Avantages,
  parameters: {
    docs: {
      description: {
        component:
          '"Mes avantages" widget: links to the benefits offered to the users. `AvantagesContainer` shows the benefits the super admins configured in the admin console, for the platform or the tenant of the user, and nothing without any.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Avantages>;

const items: AvantagesItem[] = [
  {
    id: 'textbooks',
    title: 'Manuels scolaires gratuits',
    subtitle: 'Fourniture gratuite pour tous les lycéens',
    href: '#',
    imageUrl: imgUniversalis,
  },
  {
    id: 'transport',
    title: 'Transport scolaire',
    subtitle: 'Transports gratuits ou réduits pour les élèves',
    href: '#',
    imageUrl: imgQwant,
  },
  {
    id: 'drivingLicence',
    title: 'Aide au permis B',
    subtitle: 'Subvention pour le passage du permis de conduire',
    href: '#',
    imageUrl: imgEdumalin,
  },
  {
    id: 'ter',
    title: 'TER à prix réduits',
    subtitle: 'Se déplacer en train régional à tarif réduit',
    href: '#',
    imageUrl: imgCommunities,
  },
];

export const Default: Story = {
  render: () => (
    <div style={{ maxWidth: 402 }}>
      <Avantages handleActionClick={() => {}} items={items} />
    </div>
  ),
};

export const WithoutImages: Story = {
  render: () => (
    <div style={{ maxWidth: 402 }}>
      <Avantages
        handleActionClick={() => {}}
        items={items.map(({ imageUrl: _imageUrl, ...item }) => item)}
      />
    </div>
  ),
};

export const WithoutSeeMore: Story = {
  render: () => (
    <div style={{ maxWidth: 402 }}>
      <Avantages items={items} />
    </div>
  ),
};
