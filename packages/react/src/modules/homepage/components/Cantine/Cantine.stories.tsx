import type { School } from '@edifice.io/client';
import { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { mockSchools } from '../../../../../../config/src/msw/data/schoolSpace';
import Cantine, { CantineProps } from './Cantine';
import CantineModal from './CantineModal';
import { CantineDish, CantineMenuType, CantineSection } from './types';

const meta: Meta<typeof Cantine> = {
  title: 'Modules/Homepage/Cantine',
  component: Cantine,
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 397 }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Menu de la cantine. Avec plusieurs établissements, le widget propose de choisir l’établissement, synchronisé avec la modale. Le bouton plein écran ouvre la modale de navigation par jour, avec sélection de l’établissement et du service.',
      },
    },
  },
};

export default meta;

function dish(overrides: Partial<CantineDish>): CantineDish {
  return {
    id: overrides.label ?? 'dish',
    label: 'Plat',
    vegetarien: false,
    faitmaison: false,
    bio: false,
    local: false,
    allergens: [],
    ...overrides,
  };
}

const mockSections: CantineSection[] = [
  {
    category: 'entree',
    items: [
      dish({
        id: 'coleslaw',
        label: 'Coleslaw',
        vegetarien: true,
        faitmaison: true,
        allergens: ['gluten', 'oeuf', 'soja lait', 'moutarde'],
      }),
      dish({
        id: 'concombre',
        label: 'Concombre à la crème',
        vegetarien: true,
        bio: true,
        allergens: ['lait'],
      }),
      dish({ id: 'melon', label: 'Melon charentais', vegetarien: true }),
    ],
  },
  {
    category: 'plat',
    items: [
      dish({
        id: 'blanquette',
        label: 'Blanquette de veau',
        faitmaison: true,
        local: true,
        allergens: ['gluten', 'lait', 'celeri'],
      }),
    ],
  },
  {
    category: 'accompagnement',
    items: [
      dish({
        id: 'riz',
        label: 'Riz pilaf',
        vegetarien: true,
        bio: true,
        local: true,
      }),
    ],
  },
  {
    category: 'laitage',
    items: [
      dish({ id: 'saint-moret', label: 'Saint môret', allergens: ['lait'] }),
      dish({
        id: 'chevretine',
        label: 'Chevretine',
        local: true,
        allergens: ['lait'],
      }),
    ],
  },
  {
    category: 'dessert',
    items: [
      dish({
        id: 'fruits',
        label: 'Fruits au sirop',
        vegetarien: true,
        faitmaison: true,
        bio: true,
        local: true,
      }),
    ],
  },
];

interface CantineWithModalProps extends Omit<
  CantineProps,
  'handleFullScreenClick' | 'selectedSchool' | 'onSelectedSchoolChange'
> {
  schools: School[];
  hasDinner: boolean;
}

/**
 * Story-only wrapper: mounts the widget together with the modal it opens,
 * so a click on the full-screen button shows the real `CantineModal` instead
 * of leaving it as a separate, disconnected story.
 */
function CantineWithModal({
  schools,
  hasDinner,
  ...cantineProps
}: CantineWithModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [schoolId, setSchoolId] = useState(schools[0]?.id);
  const [menuType, setMenuType] = useState<CantineMenuType>('lunch');

  const selectedSchool = schools.find((school) => school.id === schoolId);

  return (
    <>
      <Cantine
        {...cantineProps}
        handleFullScreenClick={() => setIsOpen(true)}
        schools={schools}
        selectedSchool={selectedSchool}
        onSelectedSchoolChange={setSchoolId}
      />
      <CantineModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        schools={schools}
        selectedSchool={selectedSchool}
        onSchoolChange={setSchoolId}
        hasDinner={hasDinner}
        menuType={menuType}
        onMenuTypeChange={setMenuType}
        date="2026-06-18"
        canGoPrevious
        canGoNext
        onPreviousDay={() => {}}
        onNextDay={() => {}}
        sections={cantineProps.sections}
        status={cantineProps.status}
      />
    </>
  );
}

type Story = StoryObj<typeof CantineWithModal>;

const baseArgs = {
  status: 'default' as const,
  sections: mockSections,
  schools: mockSchools,
  hasDinner: true,
};

export const Default: Story = {
  render: (args) => <CantineWithModal {...args} />,
  args: baseArgs,
  parameters: {
    docs: {
      description: {
        story:
          'Plusieurs établissements et déjeuner + dîner : le widget affiche la sélection d’établissement, la modale affiche les deux sélections.',
      },
    },
  },
};

export const UnSeulEtablissement: Story = {
  render: (args) => <CantineWithModal {...args} />,
  args: {
    ...baseArgs,
    schools: [mockSchools[0]],
  },
  parameters: {
    docs: {
      description: {
        story:
          'Un seul établissement : ni le widget ni la modale n’affichent de sélection d’établissement.',
      },
    },
  },
};

export const UnMenu: Story = {
  render: (args) => <CantineWithModal {...args} />,
  args: {
    ...baseArgs,
    hasDinner: false,
  },
  parameters: {
    docs: {
      description: {
        story:
          'Seul le déjeuner est proposé : la modale n’affiche pas de sélection du service.',
      },
    },
  },
};

export const Chargement: Story = {
  render: (args) => <CantineWithModal {...args} />,
  args: {
    ...baseArgs,
    status: 'loading',
    sections: [],
  },
};

const loadedProps: CantineProps = {
  status: 'default',
  sections: mockSections,
  handleFullScreenClick: () => {},
};

const loadingProps: CantineProps = { ...loadedProps, isLoading: true };

export const Skeleton: Story = {
  render: () => <Cantine {...loadingProps} />,
};

export const SkeletonAboveTheLoadedCard: Story = {
  render: () => (
    <div className="skeleton-overlay-stack">
      <Cantine {...loadingProps} />
      <Cantine {...loadedProps} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'The skeleton card shown while the widget loads, stacked on top of the loaded card. Its content block is sized to this loaded card, so any difference in height is the layout shift the user would see.',
      },
    },
  },
};

export const SkeletonSuperimposedOnTheLoadedCard: Story = {
  render: () => (
    <div className="skeleton-overlay">
      <Cantine {...loadedProps} />
      <div className="skeleton-overlay-top">
        <Cantine {...loadingProps} />
      </div>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        story:
          'The skeleton card superimposed on the loaded card, at partial opacity. The header and the content block should cover the loaded header and content exactly.',
      },
    },
  },
};

export const Vide: Story = {
  render: (args) => <CantineWithModal {...args} />,
  args: {
    ...baseArgs,
    status: 'empty',
    sections: [],
  },
};

export const Erreur: Story = {
  render: (args) => <CantineWithModal {...args} />,
  args: {
    ...baseArgs,
    status: 'error',
    sections: [],
  },
};
