import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import ForgotPassword from '../src/components/ForgotPassword'

vi.mock('../src/utils/axios', () => ({
  default: { post: vi.fn() },
}))

import api from '../src/utils/axios'

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/forgot-password']}>
      <Routes>
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<div>reset password page</div>} />
        <Route path="/login" element={<div>login page</div>} />
      </Routes>
    </MemoryRouter>
  )

describe('ForgotPassword', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the form', () => {
    renderPage()
    expect(screen.getByRole('heading', { name: 'Forgot Password' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email Address')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Request Reset Link' })).toBeInTheDocument()
  })

  it('rejects an empty email without calling the API', () => {
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Request Reset Link' }))
    expect(screen.getByText('Please enter your email address.')).toBeInTheDocument()
    expect(api.post).not.toHaveBeenCalled()
  })

  it('posts a trimmed email and shows the success message', async () => {
    api.post.mockResolvedValue({ data: { success: true, message: 'Check your inbox.' } })
    renderPage()
    fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: '  me@example.com  ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Request Reset Link' }))

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/auth/request-reset', { email: 'me@example.com' }))
    expect(await screen.findByText('Check your inbox.')).toBeInTheDocument()
    expect(screen.getByLabelText('Email Address')).toHaveValue('')
  })

  it('shows the API error message when the request fails', async () => {
    api.post.mockRejectedValue({ response: { data: { message: 'Too many requests' } } })
    renderPage()
    fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: 'me@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Request Reset Link' }))
    expect(await screen.findByText('Too many requests')).toBeInTheDocument()
  })

  it('follows the debug reset token to the reset page in development', async () => {
    api.post.mockResolvedValue({
      data: { success: true, message: 'Sent.', debug: { reset_token: 'tok-123' } },
    })
    renderPage()
    fireEvent.change(screen.getByLabelText('Email Address'), { target: { value: 'me@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Request Reset Link' }))

    await waitFor(() => expect(screen.getByText(/Reset token: tok-123/)).toBeInTheDocument(), { timeout: 3000 })
    await waitFor(() => expect(screen.getByText('reset password page')).toBeInTheDocument(), { timeout: 3000 })
  })
})
