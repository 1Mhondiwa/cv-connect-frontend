import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import MyFeedback from '../../src/features/interviews/MyFeedback';
import { formatDate } from '../../src/lib/format';
import { mockApi, renderApp } from '../helpers';

describe('MyFeedback', () => {
  it('shows the summary and the feedback the company left', async () => {
    mockApi({
      'GET /interview/my-feedback': {
        data: {
          summary: { totalInterviews: 2, averageRating: 4, hireRecommendations: 1 },
          interviews: [
            {
              interview_id: 1,
              request_title: 'Checkout rebuild',
              company_name: 'Acme Retail',
              scheduled_date: '2026-12-18T09:00:00Z',
              feedback_id: 8,
              recommendation: 'hire',
              technical_skills_rating: 4.5,
              communication_rating: 5,
              cultural_fit_rating: 4,
              overall_rating: 4,
              strengths: 'Clear, careful questions',
              areas_for_improvement: 'Talk through trade-offs sooner',
              detailed_feedback: 'Solid on SQL and React.',
            },
            {
              interview_id: 2,
              request_title: 'Payments integration',
              company_name: 'Blue Bank',
              scheduled_date: '2026-12-22T11:00:00Z',
              feedback_id: null,
            },
          ],
        },
      },
    });
    renderApp(<MyFeedback />);

    expect(await screen.findByText('Checkout rebuild')).toBeInTheDocument();
    expect(screen.getByText('Interviews')).toBeInTheDocument();
    expect(screen.getByText('Average rating')).toBeInTheDocument();
    expect(screen.getAllByText('Would hire')).toHaveLength(2);
    expect(screen.getByText(`Acme Retail · ${formatDate('2026-12-18T09:00:00Z')}`)).toBeInTheDocument();
    expect(screen.getByText('Solid on SQL and React.')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Technical skills: 4.5 out of 5' })).toBeInTheDocument();
    expect(screen.getByText('Payments integration')).toBeInTheDocument();
    expect(screen.getByText('The company has not sent feedback yet.')).toBeInTheDocument();
  });

  it('explains that feedback appears after the first finished interview', async () => {
    mockApi({
      'GET /interview/my-feedback': {
        data: { summary: { totalInterviews: 0, averageRating: 0, hireRecommendations: 0 }, interviews: [] },
      },
    });
    renderApp(<MyFeedback />);

    expect(await screen.findByText('No feedback yet')).toBeInTheDocument();
    expect(screen.getByText('It appears here after your first finished interview.')).toBeInTheDocument();
    expect(screen.getByText('–')).toBeInTheDocument();
  });
});
