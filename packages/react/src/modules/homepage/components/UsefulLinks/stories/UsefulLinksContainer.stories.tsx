import { Meta, StoryObj } from '@storybook/react-vite';
import { Toaster } from 'react-hot-toast';

import { UsefulLinksContainer } from '../UsefulLinksContainer';

const meta: Meta<typeof UsefulLinksContainer> = {
  title: 'Modules/Homepage/UsefulLinks/Container',
  component: UsefulLinksContainer,
  decorators: [
    // The success toasts need a Toaster, rendered by PageLayout in the apps.
    (Story) => (
      <div style={{ maxWidth: 400, width: '100%' }}>
        {Story()}
        <Toaster />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          "UsefulLinksContainer connecte le widget « Liens utiles » à l'API directory (mockée ici via MSW). Les liens mockés sont volontairement renvoyés dans le désordre : ils s'affichent triés par ordre alphabétique (sans tenir compte de la casse ni des accents), y compris après un ajout ou une modification. Ouvrez « Éditer » pour tester le CRUD complet (ajout, modification, suppression).",
      },
    },
    // Interaction demo: no visual regression value beyond what
    // UsefulLinks/UsefulLinksModal/LinkForm stories already cover.
    chromatic: { disableSnapshot: true },
  },
};

export default meta;
type Story = StoryObj<typeof UsefulLinksContainer>;

export const Default: Story = {};
