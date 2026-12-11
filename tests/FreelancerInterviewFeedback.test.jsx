import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import FreelancerInterviewFeedback from '../src/components/FreelancerInterviewFeedback'

vi.mock('../src/utils/axios', () => ({
  default: { get: vi.fn() },
}))

import api from '../src/utils/axios'

const interview = {
  interview_id: 7,
  feedback_id: 21,
  job_title: 'Full-Stack Developer',
  company_industry: 'Software',
  interviewer_name: 'Naledi Mokoena',
  scheduled_date: '2026-11-28T10:00:00Z',
  overall_rating: 4.5,
  technical_skills_rating: 4,
  communication_rating: 5,
  cultural_fit_rating: 4,
  recommendation: 'hire',
  strengths: 'Clear explanations of the database design.',
  areas_for_improvement: 'More detail on testing.',
}

const summary = { totalInterviews: 1, averageRating: 4.5, hireRecommendations: 1, feedbackReceived: 1 }

describe('FreelancerInterviewFeedback', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('shows the loading state while the request is in flight', () => {
    api.get.mockReturnValue(new Promise(() => {}))
    render(<FreelancerInterviewFeedback />)
    expect(screen.getByText('Loading your interview feedback...')).toBeInTheDocument()
  })

  it('renders the summary and each interview with its recommendation badge', async () => {
    api.get.mockResolvedValue({ data: { success: true, data: { interviews: [interview], summary } } })
    render(<FreelancerInterviewFeedback />)

    expect(await screen.findByText('Full-Stack Developer')).toBeInTheDocument()
    expect(screen.getByText('Recommended for Hire')).toBeInTheDocument()
    expect(screen.getByText('Total Interviews')).toBeInTheDocument()
    expect(screen.getByText('Hire Recommendations')).toBeInTheDocument()
    expect(screen.getByText('Clear explanations of the database design.')).toBeInTheDocument()
    expect(api.get).toHaveBeenCalledWith('/interview/my-feedback')
  })

  it('shows the empty state when there are no interviews', async () => {
    api.get.mockResolvedValue({ data: { success: true, data: { interviews: [], summary } } })
    render(<FreelancerInterviewFeedback />)
    expect(await screen.findByText('No Interview Feedback Yet')).toBeInTheDocument()
  })

  it('shows the error and retries when Try Again is clicked', async () => {
    api.get.mockRejectedValueOnce(new Error('network'))
    render(<FreelancerInterviewFeedback />)

    expect(await screen.findByText(/Failed to load interview feedback/)).toBeInTheDocument()

    api.get.mockResolvedValueOnce({ data: { success: true, data: { interviews: [], summary } } })
    fireEvent.click(screen.getByRole('button', { name: /Try Again/i }))

    await waitFor(() => expect(api.get).toHaveBeenCalledTimes(2))
    expect(await screen.findByText('No Interview Feedback Yet')).toBeInTheDocument()
  })

  it('treats an unsuccessful response as an error', async () => {
    api.get.mockResolvedValue({ data: { success: false } })
    render(<FreelancerInterviewFeedback />)
    expect(await screen.findByText('Failed to load interview feedback')).toBeInTheDocument()
  })
})
