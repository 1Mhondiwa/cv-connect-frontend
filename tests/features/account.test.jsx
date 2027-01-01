import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import ActivityList from '../../src/features/account/ActivityList';
import { formatDateTime } from '../../src/lib/format';
import { mockApi, renderApp } from '../helpers';

beforeEach(() => vi.restoreAllMocks());

describe('ActivityList', () => {
  it('shows the server details, or a readable activity type, with the status and time', async () => {
    mockApi({
      'GET /freelancer/activity': {
        activities: [
          { activity_id: 1, activity_type: 'job_applied', details: 'Applied to Acme', activity_date: '2026-12-30T09:15:00Z', status: 'completed' },
          { activity_id: 2, activity_type: 'profile_updated', details: null, activity_date: '2026-12-29T08:00:00Z', status: 'pending' },
        ],
      },
    });
    renderApp(<ActivityList role="freelancer" />);

    expect(await screen.findByText('Applied to Acme')).toBeInTheDocument();
    expect(screen.getByText('Profile updated')).toBeInTheDocument();
    expect(screen.getByText(formatDateTime('2026-12-29T08:00:00Z'))).toBeInTheDocument();
    expect(screen.getByText('Completed')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
  });

  it('shows the empty state when there has been no activity', async () => {
    mockApi({ 'GET /associate/activity': { activities: [] } });
    renderApp(<ActivityList role="associate" />);

    expect(await screen.findByText('Nothing here yet')).toBeInTheDocument();
  });
});
