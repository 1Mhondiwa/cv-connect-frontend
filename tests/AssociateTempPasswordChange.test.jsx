import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import AssociateTempPasswordChange from '../src/components/AssociateTempPasswordChange'

const mockUpdateUser = vi.fn()
const mockLogout = vi.fn()
const mockNavigate = vi.fn()
let mockUser = { user_type: 'associate', has_changed_temp_password: false }

vi.mock('../src/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: mockUser,
    updateUser: mockUpdateUser,
    logout: mockLogout,
  }),
}))

vi.mock('../src/utils/axios', () => ({
  default: { post: vi.fn() },
}))

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return { ...actual, useNavigate: () => mockNavigate }
})

import api from '../src/utils/axios'

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/associate/change-temp-password']}>
      <Routes>
        <Route path="/login" element={<div>login page</div>} />
        <Route path="/associate/dashboard" element={<div>associate dashboard</div>} />
        <Route path="/associate/change-temp-password" element={<AssociateTempPasswordChange />} />
      </Routes>
    </MemoryRouter>
  )

const fill = (current, next, confirm) => {
  fireEvent.change(screen.getByLabelText(/Current Password/), { target: { name: 'oldPassword', value: current } })
  fireEvent.change(screen.getByLabelText(/^New Password/), { target: { name: 'newPassword', value: next } })
  fireEvent.change(screen.getByLabelText(/Confirm New Password/), { target: { name: 'confirmPassword', value: confirm } })
}

describe('AssociateTempPasswordChange', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
    mockUser = { user_type: 'associate', has_changed_temp_password: false }
  })

  it('redirects to login when there is no user', () => {
    mockUser = null
    renderPage()
    expect(mockNavigate).toHaveBeenCalledWith('/login')
  })

  it('redirects to the dashboard when the temporary password was already changed', () => {
    mockUser = { user_type: 'associate', has_changed_temp_password: true }
    renderPage()
    expect(mockNavigate).toHaveBeenCalledWith('/associate/dashboard')
  })

  it('renders the form for an associate on first login', () => {
    renderPage()
    expect(screen.getByText(/Welcome to CV-Connect!/)).toBeInTheDocument()
    expect(screen.getByLabelText(/Current Password/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Change Password & Continue/i })).toBeDisabled()
  })

  it('keeps submit disabled for a weak password and enables it for a strong one', () => {
    renderPage()
    fill('temp123', 'abc', 'abc')
    expect(screen.getByRole('button', { name: /Change Password & Continue/i })).toBeDisabled()

    fill('temp123', 'Abcd123!', 'Abcd123!')
    expect(screen.getByRole('button', { name: /Change Password & Continue/i })).toBeEnabled()
  })

  it('rejects mismatched passwords without calling the API', async () => {
    renderPage()
    fill('temp123', 'Abcd123!', 'Abcd999!')
    fireEvent.click(screen.getByRole('button', { name: /Change Password & Continue/i }))
    expect(await screen.findByText('New passwords do not match.')).toBeInTheDocument()
    expect(api.post).not.toHaveBeenCalled()
  })

  it('submits the change, updates the user and redirects on success', async () => {
    api.post.mockResolvedValue({ data: { success: true } })
    localStorage.setItem('token', 'tok')
    renderPage()
    fill('temp123', 'Abcd123!', 'Abcd123!')
    fireEvent.click(screen.getByRole('button', { name: /Change Password & Continue/i }))

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith(
        '/associate/change-password',
        { oldPassword: 'temp123', newPassword: 'Abcd123!' },
        { headers: { Authorization: 'Bearer tok' } }
      )
    )
    expect(mockUpdateUser).toHaveBeenCalledWith({ ...mockUser, has_changed_temp_password: true })
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/associate/dashboard'), { timeout: 3000 })
  })

  it('shows the API error message when the change fails', async () => {
    api.post.mockRejectedValue({ response: { data: { message: 'Old password is incorrect' } } })
    renderPage()
    fill('temp123', 'Abcd123!', 'Abcd123!')
    fireEvent.click(screen.getByRole('button', { name: /Change Password & Continue/i }))
    expect(await screen.findByText('Old password is incorrect')).toBeInTheDocument()
  })
})
