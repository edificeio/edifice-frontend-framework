import { CalendarEvent } from '@edifice.io/client';
import { fireEvent, render, screen } from '~/setup';
import { AgendaContainer } from './AgendaContainer';

const { useAgendaContainer } = vi.hoisted(() => ({
  useAgendaContainer: vi.fn(),
}));

vi.mock('./hooks/useAgendaContainer', () => ({ useAgendaContainer }));

const event: CalendarEvent = {
  id: 'event-1',
  calendarId: 'calendar-1',
  title: 'Réunion',
  startMoment: '2026-09-10T09:00:00.000Z',
  endMoment: '2026-09-10T10:00:00.000Z',
  allDay: false,
};

describe('AgendaContainer', () => {
  afterEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders the events returned by useAgendaContainer', () => {
    useAgendaContainer.mockReturnValue({
      events: [event],
      isLoading: false,
      error: null,
    });

    render(<AgendaContainer />);

    expect(screen.getByText('Réunion')).toBeInTheDocument();
  });

  it('shows the skeleton card instead of the events while they load', () => {
    useAgendaContainer.mockReturnValue({
      events: [],
      isLoading: true,
      error: null,
    });

    render(<AgendaContainer />);

    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByTestId('agenda-event-card')).not.toBeInTheDocument();
  });

  it('opens the agenda module root when an event is clicked, in the same tab', () => {
    useAgendaContainer.mockReturnValue({
      events: [event],
      isLoading: false,
      error: null,
    });
    const open = vi.fn();
    vi.stubGlobal('open', open);

    render(<AgendaContainer />);
    fireEvent.click(screen.getByTestId('agenda-event-card'));

    expect(open).toHaveBeenCalledWith('/calendar', '_self');
  });
});
