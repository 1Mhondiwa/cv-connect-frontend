import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import AdminCreate from '../src/components/AdminCreate'

const mockNavigate = vi.fn()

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
    <MemoryRouter initialEntries={['/admin/create']}>
      <Routes>
        <Route path="/admin/create" element={<AdminCreate />} />
        <Route path="/admin/dashboard" element={<div>admin dashboard</div>} />
      </Routes>
    </MemoryRouter>
  )

const fill = ({ email = 'admin@cv-connect.co.za', password = 'secret123', confirm = password, key = 'sk-test' } = {}) => {
  fireEvent.change(screen.getByPlaceholderText('Admin Email'), { target: { name: 'email', value: email } })
  fireEvent.change(screen.getByPlaceholderText('Password'), { target: { name: 'password', value: password } })
  fireEvent.change(screen.getByPlaceholderText('Confirm Password'), { target: { name: 'confirm_password', value: confirm } })
  fireEvent.change(screen.getByPlaceholderText('Secret Key (from .env file)'), { target: { name: 'secretKey', value: key } })
}

const submit = () => fireEvent.click(screen.getByRole('button', { name: /Create Admin Account/i }))

describe('AdminCreate', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('renders the form and the security warning', () => {
    renderPage()
    expect(screen.getByRole('heading', { name: 'Create Admin Account' })).toBeInTheDocument()
    expect(screen.getByText(/should not be exposed publicly/i)).toBeInTheDocument()
  })

  it('validates every field before calling the API', () => {
    renderPage()
    submit()
    expect(screen.getByText('Email is required')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
    expect(screen.getByText('Please confirm your password')).toBeInTheDocument()
    expect(screen.getByText('Secret key is required')).toBeInTheDocument()
    expect(api.post).not.toHaveBeenCalled()
  })

  it('rejects a short password, a mismatch and a malformed email', () => {
    renderPage()
    fill({ email: 'not-an-email', password: 'abc', confirm: 'xyz' })
    // submit the form directly: the native email input blocks the click in jsdom
    fireEvent.submit(screen.getByRole('button', { name: /Create Admin Account/i }).closest('form'))
    expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument()
    expect(screen.getByText('Password must be at least 6 characters long')).toBeInTheDocument()
    expect(screen.getByText('Passwords do not match')).toBeInTheDocument()
    expect(api.post).not.toHaveBeenCalled()
  })

  it('clears a field error as the user types', () => {
    renderPage()
    submit()
    expect(screen.getByText('Email is required')).toBeInTheDocument()
    fireEvent.change(screen.getByPlaceholderText('Admin Email'), { target: { name: 'email', value: 'a' } })
    expect(screen.queryByText('Email is required')).not.toBeInTheDocument()
  })

  it('posts trimmed values, stores the session and redirects on success', async () => {
    api.post.mockResolvedValue({ data: { success: true, data: { token: 'tok', user_id: 1, email: 'admin@cv-connect.co.za' } } })
    renderPage()
    fill({ email: '  admin@cv-connect.co.za  ' })
    submit()

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith('/auth/create-admin', {
        email: 'admin@cv-connect.co.za',
        password: 'secret123',
        secretKey: 'sk-test',
      })
    )
    expect(localStorage.getItem('token')).toBe('tok')
    expect(JSON.parse(localStorage.getItem('user'))).toMatchObject({ user_type: 'admin' })
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/admin/dashboard'), { timeout: 4000 })
  })

  it('maps backend validation errors onto the fields', async () => {
    api.post.mockRejectedValue({ response: { data: { errors: [{ path: 'secretKey', msg: 'Invalid secret key' }] } } })
    renderPage()
    fill()
    submit()
    expect(await screen.findByText('Invalid secret key')).toBeInTheDocument()
  })

  it('shows the server message on failure', async () => {
    api.post.mockRejectedValue({ response: { data: { message: 'That email already exists' } } })
    renderPage()
    fill()
    submit()
    expect(await screen.findByText('That email already exists')).toBeInTheDocument()
  })
})
