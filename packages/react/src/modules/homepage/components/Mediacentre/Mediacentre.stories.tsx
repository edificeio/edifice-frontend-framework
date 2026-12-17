import { School } from '@edifice.io/client';
import { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import Mediacentre, { MediacentreProps } from './Mediacentre';
import { MediacentreResource, MediacentreView } from './types';

const meta: Meta<typeof Mediacentre> = {
  title: 'Modules/Homepage/Mediacentre',
  component: Mediacentre,
  parameters: {
    docs: {
      description: {
        component:
          "Médiacentre widget: the user's favorite resources and the Universalis search. With several `views`, chips switch between the favorites, the resources pinned by the selected school and the orientation signets.",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Mediacentre>;

const mockResources: MediacentreResource[] = [
  {
    id: '1',
    title: 'Hyperbole | Mathématiques 3e',
    subtitle: 'Éditions Nathan',
    href: 'https://example.com/hyperbole',
  },
  {
    id: '2',
    title: 'Magellan Histoire-Géographie',
    subtitle: 'Éditions Hatier',
    href: 'https://example.com/magellan',
  },
  {
    id: '3',
    title: 'Dictionnaire de Physique et de Chimie',
    subtitle: 'Éditions Nathan',
    href: 'https://example.com/dictionnaire',
  },
];

const renderWithProps = (props: Partial<MediacentreProps>) => () => (
  <div style={{ maxWidth: 402 }}>
    <Mediacentre handleActionClick={() => {}} resources={[]} {...props} />
  </div>
);

export const Default: Story = {
  render: renderWithProps({
    resources: mockResources,
    hasUniversalis: true,
    uai: '0012345A',
  }),
};

export const UniversalisWithoutUai: Story = {
  render: renderWithProps({ resources: mockResources, hasUniversalis: true }),
};

export const WithoutUniversalisAccess: Story = {
  render: renderWithProps({ resources: mockResources, uai: '0012345A' }),
};

export const WithListsAndSchools: Story = {
  render: () => {
    const views: MediacentreView[] = ['favorites', 'pins', 'orientation'];
    const schools = [
      {
        id: 'a',
        name: 'Lycée Montaigne',
        UAI: '0012345A',
        classes: [],
        exports: null,
      },
      {
        id: 'b',
        name: 'Lycée Victor Hugo',
        UAI: '0012346B',
        classes: [],
        exports: null,
      },
    ];
    const StoryComponent = () => {
      const [view, setView] = useState<MediacentreView>('pins');
      const [school, setSchool] = useState<School>(schools[0]);
      return (
        <div style={{ maxWidth: 402 }}>
          <Mediacentre
            handleActionClick={() => {}}
            resources={view === 'orientation' ? [] : mockResources}
            hasUniversalis
            uai={school.UAI}
            views={views}
            view={view}
            onViewChange={setView}
            schools={schools}
            selectedSchool={school}
            onSelectedSchoolChange={setSchool}
          />
        </div>
      );
    };
    return <StoryComponent />;
  },
};

export const Loading: Story = {
  render: renderWithProps({ isLoading: true }),
};

export const Empty: Story = {
  render: renderWithProps({ hasUniversalis: true, uai: '0012345A' }),
};

export const Error: Story = {
  render: renderWithProps({ isError: true, hasUniversalis: true }),
};
