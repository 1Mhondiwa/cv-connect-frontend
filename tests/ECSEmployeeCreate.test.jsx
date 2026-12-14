import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import ECSEmployeeCreate from '../src/components/ECSEmployeeCreate'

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
    <MemoryRouter initialEntries={['/ecs/create']}>
      <Routes>
        <Route path="/ecs/create" element={<ECSEmployeeCreate />} />
        <Route path="/login" element={<div>login page</div>} />
      </Routes>
    </MemoryRouter>
  )

const fill = (over = {}) => {
  const v = {
    email: 'ecs@cv-connect.co.za', first: 'Thandi', last: 'Nkosi', phone: '0712345678',
    dept: 'Support', pos: 'Agent', empId: '', password: 'secret123', confirm: 'secret123',
    key: 'sk-ecs', ...over,
  }
  fireEvent.change(screen.getByPlaceholderText('Employee Email'), { target: { name: 'email', value: v.email } })
  fireEvent.change(screen.getByPlaceholderText('First Name'), { target: { name: 'first_name', value: v.first } })
  fireEvent.change(screen.getByPlaceholderText('Last Name'), { target: { name: 'last_name', value: v.last } })
  fireEvent.change(screen.getByPlaceholderText('Phone Number'), { target: { name: 'phone', value: v.phone } })
  fireEvent.change(screen.getByPlaceholderText('Department'), { target: { name: 'department', value: v.dept } })
  fireEvent.change(screen.getByPlaceholderText('Position/Job Title'), { target: { name: 'position', value: v.pos } })
  fireEvent.change(screen.getByPlaceholderText('Employee ID Number (Optional)'), { target: { name: 'employee_id_number', value: v.empId } })
  fireEvent.change(screen.getByPlaceholderText('Password'), { target: { name: 'password', value: v.password } })
  fireEvent.change(screen.getByPlaceholderText('Confirm Password'), { target: { name: 'confirm_password', value: v.confirm } })
  fireEvent.change(screen.getByPlaceholderText('ECS Employee Secret Key'), { target: { name: 'secretKey', value: v.key } })
}

const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Create ECS Employee Account' }))

describe('ECSEmployeeCreate', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('renders the form and the security warning', () => {
    renderPage()
    expect(screen.getByRole('heading', { name: 'Create ECS Employee Account' })).toBeInTheDocument()
    expect(screen.getByText(/should not be exposed publicly/i)).toBeInTheDocument()
  })

  it('validates every required field before calling the API', () => {
    renderPage()
    submit()
    expect(screen.getByText('Email is required')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
    expect(screen.getByText('Please confirm your password')).toBeInTheDocument()
    expect(screen.getByText('First name is required')).toBeInTheDocument()
    expect(screen.getByText('Last name is required')).toBeInTheDocument()
    expect(screen.getByText('Phone number is required')).toBeInTheDocument()
    expect(screen.getByText('Department is required')).toBeInTheDocument()
    expect(screen.getByText('Position is required')).toBeInTheDocument()
    expect(screen.getByText('Secret key is required')).toBeInTheDocument()
    expect(api.post).not.toHaveBeenCalled()
  })

  it('rejects a malformed email, a short password and a mismatch', () => {
    renderPage()
    fill({ email: 'nope', password: 'abc', confirm: 'xyz' })
    fireEvent.submit(screen.getByRole('button', { name: 'Create ECS Employee Account' }).closest('form'))
    expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument()
    expect(screen.getByText('Password must be at least 6 characters long')).toBeInTheDocument()
    expect(screen.getByText('Passwords do not match')).toBeInTheDocument()
    expect(api.post).not.toHaveBeenCalled()
  })

  it('clears a field error as the user types', () => {
    renderPage()
    submit()
    expect(screen.getByText('Department is required')).toBeInTheDocument()
    fireEvent.change(screen.getByPlaceholderText('Department'), { target: { name: 'department', value: 'S' } })
    expect(screen.queryByText('Department is required')).not.toBeInTheDocument()
  })

  it('posts trimmed values with a null employee id, clears the session and redirects', async () => {
    api.post.mockResolvedValue({ data: { success: true } })
    localStorage.setItem('token', 'old')
    localStorage.setItem('user', '{"user_type":"freelancer"}')
    renderPage()
    fill({ email: '  ecs@cv-connect.co.za  ', first: ' Thandi ', empId: '  ' })
    submit()

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith('/auth/create-ecs-employee', {
        email: 'ecs@cv-connect.co.za',
        password: 'secret123',
        first_name: 'Thandi',
        last_name: 'Nkosi',
        phone: '0712345678',
        department: 'Support',
        position: 'Agent',
        employee_id_number: null,
        secretKey: 'sk-ecs',
      })
    )
    expect(localStorage.getItem('token')).toBeNull()
    expect(localStorage.getItem('user')).toBeNull()
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/login'), { timeout: 4000 })
  })

  it('maps backend validation errors onto the fields', async () => {
    api.post.mockRejectedValue({ response: { data: { errors: [{ path: 'secretKey', msg: 'Invalid secret key' }] } } })
    renderPage()
    fill()
    submit()
    expect(await screen.findByText('Invalid secret key')).toBeInTheDocument()
  })

  it('shows the server message on failure', async () => {
    api.post.mockRejectedValue({ response: { data: { message: 'Employee email already exists' } } })
    renderPage()
    fill()
    submit()
    expect(await screen.findByText('Employee email already exists')).toBeInTheDocument()
  })
})
