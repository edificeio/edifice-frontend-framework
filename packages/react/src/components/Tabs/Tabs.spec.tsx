import { useState } from 'react';
import { render, screen } from '~/setup';
import Tabs from './components/Tabs';
import { TabsItemProps } from './components/TabsItem';

const items: TabsItemProps[] = [
  { id: 'one', icon: null, label: 'One', content: <div>Content one</div> },
  { id: 'two', icon: null, label: 'Two', content: <div>Content two</div> },
  {
    id: 'three',
    icon: null,
    label: 'Three',
    content: <div>Content three</div>,
  },
];

function getTab(name: string) {
  return screen.getByRole('tab', { name });
}

describe('Tabs', () => {
  it('renders the tab list and the default panel content', () => {
    render(<Tabs defaultId="one" items={items} />);

    expect(screen.getByRole('tablist')).toBeInTheDocument();
    expect(getTab('One')).toHaveAttribute('aria-selected', 'true');
    expect(getTab('Two')).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByText('Content one')).toBeInTheDocument();
  });

  it('only gives tabIndex 0 to the active tab (roving tabindex)', () => {
    render(<Tabs defaultId="one" items={items} />);

    expect(getTab('One')).toHaveAttribute('tabindex', '0');
    expect(getTab('Two')).toHaveAttribute('tabindex', '-1');
    expect(getTab('Three')).toHaveAttribute('tabindex', '-1');
  });

  it('switches tab and calls onChange when clicking another tab', async () => {
    const onChange = vi.fn();
    const { user } = render(
      <Tabs defaultId="one" items={items} onChange={onChange} />,
    );

    await user.click(getTab('Two'));

    expect(getTab('Two')).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Content two')).toBeInTheDocument();
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'two' }),
    );
  });

  it('moves to the next/previous tab with ArrowRight/ArrowLeft, wrapping at the ends', async () => {
    const { user } = render(<Tabs defaultId="one" items={items} />);

    getTab('One').focus();
    await user.keyboard('{ArrowLeft}');
    expect(getTab('Three')).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowRight}');
    expect(getTab('One')).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowRight}');
    expect(getTab('Two')).toHaveAttribute('aria-selected', 'true');
  });

  it('sets the data-testid of an item on its tab button', () => {
    render(
      <Tabs
        defaultId="one"
        items={[{ ...items[0], 'data-testid': 'tab-one-testid' }, items[1]]}
      />,
    );

    expect(screen.getByTestId('tab-one-testid')).toBe(getTab('One'));
    expect(getTab('Two')).not.toHaveAttribute('data-testid');
  });

  it('jumps to the first/last tab with Home/End', async () => {
    const { user } = render(<Tabs defaultId="two" items={items} />);

    getTab('Two').focus();
    await user.keyboard('{End}');
    expect(getTab('Three')).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{Home}');
    expect(getTab('One')).toHaveAttribute('aria-selected', 'true');
  });

  describe('driven by the parent (activeId)', () => {
    it('displays the tab given by activeId over defaultId', () => {
      render(<Tabs defaultId="one" activeId="three" items={items} />);

      expect(getTab('Three')).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByText('Content three')).toBeInTheDocument();
    });

    it('switches tab when activeId changes and calls onChange', () => {
      const onChange = vi.fn();
      const { rerender } = render(
        <Tabs defaultId="one" items={items} onChange={onChange} />,
      );

      rerender(
        <Tabs
          defaultId="one"
          activeId="two"
          items={items}
          onChange={onChange}
        />,
      );

      expect(getTab('Two')).toHaveAttribute('aria-selected', 'true');
      expect(onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({ id: 'two' }),
      );
    });

    it('ignores an activeId that matches no tab', () => {
      const { rerender } = render(<Tabs defaultId="one" items={items} />);

      rerender(<Tabs defaultId="one" activeId="ghost" items={items} />);

      expect(getTab('One')).toHaveAttribute('aria-selected', 'true');
      expect(screen.getByText('Content one')).toBeInTheDocument();
    });

    it('selects the same tab again after a user interaction, when kept in sync', async () => {
      const Parent = () => {
        const [activeId, setActiveId] = useState<string>();
        return (
          <>
            <button onClick={() => setActiveId('three')}>drive-three</button>
            <Tabs
              defaultId="one"
              activeId={activeId}
              items={items}
              onChange={(tab) => setActiveId(tab.id)}
            />
          </>
        );
      };
      const { user } = render(<Parent />);

      await user.click(screen.getByRole('button', { name: 'drive-three' }));
      expect(getTab('Three')).toHaveAttribute('aria-selected', 'true');

      await user.click(getTab('One'));
      expect(getTab('One')).toHaveAttribute('aria-selected', 'true');

      await user.click(screen.getByRole('button', { name: 'drive-three' }));
      expect(getTab('Three')).toHaveAttribute('aria-selected', 'true');
    });
  });
});
