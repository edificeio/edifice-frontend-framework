import { USER_AVATAR } from '@edifice.io/config/src/msw/mocks/auth';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ButtonBeta } from '../../../../components';
import { default as UserSpace } from './UserSpace';

const PROFILES = [
  'Teacher',
  'Student',
  'Relative',
  'Personnel',
  'Invite',
] as const;

const meta: Meta<typeof UserSpace> = {
  title: 'Modules/Homepage/UserSpace',
  component: UserSpace,
  argTypes: {
    profile: {
      control: { type: 'select' },
      options: PROFILES,
      description:
        'Profil de l’utilisateur connecté (Guest exclu : aucun lien n’est affiché pour ce profil).',
    },
  },
  decorators: [
    (Story) => (
      <div style={{ height: '35em' }}>
        <div id="portal" />
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          "Ce storybook documente le composant UserSpace, un widget personnalisable pour l'utilisateur connecté.",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof UserSpace>;

export const DefaultUserSpace: Story = {
  args: {
    name: 'Marc',
    profile: 'Relative',
    avatar: USER_AVATAR,
  },
  render: (args) => (
    <UserSpace {...args}>On peut insérer ici d'autres widgets.</UserSpace>
  ),
  parameters: {
    docs: {
      description: {
        story: `Affiche l'avatar de l'utilisateur connecté, et son profil. D'autres widgets peuvent être incorporés`,
      },
    },
  },
};

export const WithCustomizeWidgetsButton: Story = {
  args: {
    name: 'NOMTRESLONGARALLONGE Jean-François',
    profile: 'Teacher',
    avatar: USER_AVATAR,
    onCustomizeWidgetsClick: () => alert('Ouvre le volet de personnalisation'),
  },
  render: (args) => (
    <UserSpace {...args}>On peut insérer ici d'autres widgets.</UserSpace>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'Quand `onCustomizeWidgetsClick` est fourni, un bouton apparaît en haut à droite pour ouvrir le volet de personnalisation des widgets.',
      },
    },
  },
};

export const WithActions: Story = {
  args: {
    name: 'Marc',
    profile: 'Teacher',
    avatar: USER_AVATAR,
    actions: (
      <ButtonBeta variant="ghost" color="default">
        Historique des messages flash
      </ButtonBeta>
    ),
    onCustomizeWidgetsClick: () => alert('Ouvre le volet de personnalisation'),
  },
  render: (args) => (
    <UserSpace {...args}>On peut insérer ici d'autres widgets.</UserSpace>
  ),
  parameters: {
    docs: {
      description: {
        story:
          '`actions` ajoute les actions de la plateforme en haut à droite, avant le bouton de personnalisation.',
      },
    },
  },
};
