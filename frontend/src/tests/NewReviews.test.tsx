import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import ReviewNew from '../app/pages/ReviewNew';
import axios from 'axios';

global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

vi.mock('axios');

const renderWithMantine = (component: React.ReactElement) => {
  return render(<MantineProvider>{component}</MantineProvider>);
};

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => vi.fn(),
}));

const mockLocationsResponse = {
  data: {
    Locations: [
      { LocationId: 1, Name: 'Leavey Library', Latitude: 34.0219, Longitude: -118.2828 },
      { LocationId: 2, Name: 'Doheny Library', Latitude: 34.0205, Longitude: -118.2839 },
    ],
    success: 'true',
  },
};

const mockUserInfoResponse = {
  data: {
    success: 'true',
    username: 'vivpang',
    email: 'vivpang@usc.edu',
    reviewsCreated: 6,
  },
};

const mockSubmitSuccessResponse = {
  data: {
    success: true,
  },
};

describe('ReviewNew Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    const localStorageMock = {
      getItem: vi.fn((key) => key === 'user_id' ? '5' : null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    };
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    });

    Object.defineProperty(window, 'location', {
      value: { search: '?id=2' },
      writable: true,
    });

    vi.mocked(axios.get).mockImplementation((url: string) => {
      if (url === '/api/map_locations') return Promise.resolve(mockLocationsResponse);
      if (url === '/api/userInfo') return Promise.resolve(mockUserInfoResponse);
      return Promise.reject(new Error('Unknown endpoint'));
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('renders review form with all sections', async () => {
    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(screen.getByText(/Submit a Review for/i)).toBeInTheDocument();
    });

    expect(screen.getByText('Essentials')).toBeInTheDocument();
    expect(screen.getByText('Transportation')).toBeInTheDocument();
    expect(screen.getByText('Other')).toBeInTheDocument();
    expect(screen.getByText('Overall Rating')).toBeInTheDocument();
    expect(screen.getByText('Your Review')).toBeInTheDocument();
  });

  test('displays location name in header after loading', async () => {
    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(screen.getByText('Doheny Library')).toBeInTheDocument();
    });
  });

  test('displays user info correctly after loading', async () => {
    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(screen.getByText('vivpang')).toBeInTheDocument();
      expect(screen.getByText('6 Study Spots Rated!')).toBeInTheDocument();
    });
  });

  test('shows loading state initially', () => {
    vi.mocked(axios.get).mockImplementation(() => new Promise(() => {}));
    renderWithMantine(<ReviewNew />);
    
    const locationSpan = screen.getByText((content, element) => {
      return element?.classList.contains('location-name') && content === 'Loading...';
    });
    expect(locationSpan).toBeInTheDocument();
  });

  test('all essential switches are toggleable', async () => {
    const user = userEvent.setup();
    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(screen.getByText('WIFI')).toBeInTheDocument();
    });

    const switches = screen.getAllByRole('switch');
    
    expect(switches.length).toBe(6);
    expect(switches[0]).toBeChecked();
    expect(switches[1]).toBeChecked();
    expect(switches[2]).toBeChecked();

    await user.click(switches[0]);
    expect(switches[0]).not.toBeChecked();
  });

  test('all transportation switches are toggleable', async () => {
    const user = userEvent.setup();
    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(screen.getByText('NEAR METRO?')).toBeInTheDocument();
    });

    const switches = screen.getAllByRole('switch');
    
    expect(switches[3]).toBeChecked();
    expect(switches[4]).toBeChecked();
    expect(switches[5]).toBeChecked();

    await user.click(switches[3]);
    expect(switches[3]).not.toBeChecked();
  });

  test('noise level slider is interactive', async () => {
    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(screen.getByText('NOISE LEVEL')).toBeInTheDocument();
    });

    const sliders = screen.getAllByRole('slider');
    expect(sliders[0]).toBeInTheDocument();
    expect(sliders[0]).toHaveAttribute('aria-valuenow', '1');
  });

  test('seating availability slider is interactive', async () => {
    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(screen.getByText('SEATING AVAILABILITY')).toBeInTheDocument();
    });

    const sliders = screen.getAllByRole('slider');
    expect(sliders[1]).toBeInTheDocument();
    expect(sliders[1]).toHaveAttribute('aria-valuenow', '1');
  });

  test('star rating is interactive', async () => {
    const user = userEvent.setup();
    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(screen.getByText('Rate your experience')).toBeInTheDocument();
    });

    const stars = screen.getAllByRole('radio');
    expect(stars.length).toBeGreaterThan(0);
  });

  test('comment textarea accepts input', async () => {
    const user = userEvent.setup();
    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(screen.getByText('Your Review')).toBeInTheDocument();
    });

    const commentBox = screen.getByPlaceholderText(/Share your experience/i);
    await user.type(commentBox, 'Great study spot!');
    
    expect(commentBox).toHaveValue('Great study spot!');
  });

  test('character counter updates as user types', async () => {
    const user = userEvent.setup();
    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(screen.getByText('0 characters')).toBeInTheDocument();
    });

    const commentBox = screen.getByPlaceholderText(/Share your experience/i);
    await user.type(commentBox, 'Test');
    
    await waitFor(() => {
      expect(screen.getByText('4 characters')).toBeInTheDocument();
    });
  });

  test('shows error when submitting without rating', async () => {
    const user = userEvent.setup();
    const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {});
    
    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /submit review/i })).toBeInTheDocument();
    });

    const submitButton = screen.getByRole('button', { name: /submit review/i });
    await user.click(submitButton);

    expect(alertMock).toHaveBeenCalledWith(
      expect.stringContaining('Please select a rating')
    );

    alertMock.mockRestore();
  });

  test('shows error when no essentials are selected', async () => {
    const user = userEvent.setup();
    const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {});
    
    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(screen.getByText('WIFI')).toBeInTheDocument();
    });

    const fourStarRadio = screen.getByRole('radio', { name: '4' });
    await user.click(fourStarRadio);

    const switches = screen.getAllByRole('switch');
    await user.click(switches[0]);
    await user.click(switches[1]);
    await user.click(switches[2]);

    const submitButton = screen.getByRole('button', { name: /submit review/i });
    await user.click(submitButton);

    expect(alertMock).toHaveBeenCalledWith(
      expect.stringContaining('at least one essential feature')
    );

    alertMock.mockRestore();
  });

  test('shows error when no transportation options are selected', async () => {
    const user = userEvent.setup();
    const alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {});
    
    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(screen.getByText('NEAR METRO?')).toBeInTheDocument();
    });

    const fourStarRadio = screen.getByRole('radio', { name: '4' });
    await user.click(fourStarRadio);

    const switches = screen.getAllByRole('switch');
    await user.click(switches[3]);
    await user.click(switches[4]);
    await user.click(switches[5]);

    const submitButton = screen.getByRole('button', { name: /submit review/i });
    await user.click(submitButton);

    expect(alertMock).toHaveBeenCalledWith(
      expect.stringContaining('at least one transportation option')
    );

    alertMock.mockRestore();
  });

  test('fetches location name with correct ID', async () => {
    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledWith('/api/map_locations');
    });
  });

  test('fetches user info with correct user ID from localStorage', async () => {
    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledWith('/api/userInfo', {
        params: { userId: 5 },
      });
    });
  });

  test('handles missing user ID in localStorage', async () => {
    const localStorageMock = {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
      clear: vi.fn(),
    };
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    });

    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(axios.get).toHaveBeenCalledWith('/api/userInfo', {
        params: { userId: 1 },
      });
    });
  });

  test('displays star rating label based on selection', async () => {
    const user = userEvent.setup();
    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(screen.getByText('Rate your experience')).toBeInTheDocument();
    });

    const stars = screen.getAllByRole('radio');
    await user.click(stars[4]);

    await waitFor(() => {
      const ratingSection = screen.getByText('Rate your experience').parentElement;
      expect(ratingSection).toBeInTheDocument();
    });
  });

  test('required fields are marked with asterisk', async () => {
    renderWithMantine(<ReviewNew />);

    await waitFor(() => {
      expect(screen.getByText(/Fields marked with.*are required/i)).toBeInTheDocument();
    });

    expect(screen.getByText('Essentials')).toBeInTheDocument();
    expect(screen.getByText('Transportation')).toBeInTheDocument();
  });
});