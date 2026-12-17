import imgTextbooks from '@edifice.io/bootstrap/dist/images/homepage/avantages/books.jpg';
import imgDrivingLicence from '@edifice.io/bootstrap/dist/images/homepage/avantages/permis.jpg';
import imgTer from '@edifice.io/bootstrap/dist/images/homepage/avantages/train.jpg';
import imgTransport from '@edifice.io/bootstrap/dist/images/homepage/avantages/transport.jpg';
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
          '"Mes avantages" widget: links to the benefits a region offers its pupils. `AvantagesContainer` fills it with the Nouvelle-Aquitaine benefits.',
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
    imageUrl: imgTextbooks,
  },
  {
    id: 'transport',
    title: 'Transport scolaire',
    subtitle: 'Transports gratuits ou réduits pour les élèves',
    href: '#',
    imageUrl: imgTransport,
  },
  {
    id: 'drivingLicence',
    title: 'Aide au permis B',
    subtitle: 'Subvention pour le passage du permis de conduire',
    href: '#',
    imageUrl: imgDrivingLicence,
  },
  {
    id: 'ter',
    title: 'TER à prix réduits',
    subtitle: 'Se déplacer en train régional à tarif réduit',
    href: '#',
    imageUrl: imgTer,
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
