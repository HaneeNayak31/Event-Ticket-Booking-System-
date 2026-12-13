import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

const mockEvents = [
  {
    id: 'evt-1',
    eventCode: 'GTHR-MUSIC-001',
    name: 'Afterglow Sessions',
    venue: 'The Courtyard, Mumbai',
    category: 'Music',
    description: 'Open-air live electronic sets under warm lights.',
    eventDatetime: new Date(Date.now() + 2 * 86_400_000).toISOString(),
    ticketPrice: 2200,
    seatsAvailable: 140,
  },
  {
    id: 'evt-2',
    eventCode: 'GTHR-ART-001',
    name: 'Material / Memory',
    venue: 'KNMA, New Delhi',
    category: 'Art',
    description: 'Contemporary sculpture and textile exhibition.',
    eventDatetime: new Date(Date.now() + 12 * 86_400_000).toISOString(),
    ticketPrice: 0,
    seatsAvailable: 10,
  },
];

describe('App', () => {
  afterEach(() => cleanup());

  beforeEach(() => {
    vi.restoreAllMocks();
    window.localStorage?.clear?.();
  });

  it('renders the editorial hero heading and loaded events', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => mockEvents,
      }),
    );

    render(<App />);

    expect(
      screen.getByRole('heading', { name: /Evenings & gatherings worth showing up for/i }),
    ).toBeTruthy();

    await waitFor(() => {
      expect(screen.getAllByText('Afterglow Sessions').length).toBeGreaterThan(0);
    });
    expect(screen.getByText('2 unique events')).toBeTruthy();
  });

  it('opens event details modal and displays the API event description', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => mockEvents,
      }),
    );

    render(<App />);

    await waitFor(() => {
      expect(
        screen.getAllByRole('button', { name: 'Featured event: Afterglow Sessions' }).length,
      ).toBeGreaterThan(0);
    });

    fireEvent.click(
      screen.getAllByRole('button', { name: 'Featured event: Afterglow Sessions' })[0],
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeTruthy();
    expect(within(dialog).getByText('Open-air live electronic sets under warm lights.')).toBeTruthy();
  });

  it('displays an error state with retry when loading events fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({ error: 'Database unavailable' }),
      }),
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Unable to load upcoming events')).toBeTruthy();
    });
    expect(screen.getByRole('button', { name: /Retry connection/i })).toBeTruthy();
  });

  it('sends search and category filters to the real search endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockEvents,
    });
    vi.stubGlobal('fetch', fetchMock);
    render(<App />);

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    fireEvent.change(screen.getAllByRole('textbox', { name: 'Search events' })[0], { target: { value: 'Afterglow' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));
    await waitFor(() => expect(fetchMock.mock.calls[fetchMock.mock.calls.length - 1]?.[0]).toContain('/events/search?name=Afterglow'));

    fireEvent.click(screen.getAllByRole('button', { name: 'Music' })[0]);
    await waitFor(() => expect(fetchMock.mock.calls[fetchMock.mock.calls.length - 1]?.[0]).toContain('category=Music'));
  });
});
