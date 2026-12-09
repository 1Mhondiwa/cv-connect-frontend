import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AssociateRequestForm from '../src/components/AssociateRequestForm'

vi.mock('../src/utils/axios', () => ({
  default: { post: vi.fn() },
}))

import api from '../src/utils/axios'

const renderPage = () =>
  render(
    <MemoryRouter>
      <AssociateRequestForm />
    </MemoryRouter>
  )

const field = (placeholder) => screen.getByPlaceholderText(placeholder)

const fillValid = () => {
  fireEvent.change(field('Your Company Name'), { target: { name: 'company_name', value: 'Acme Software' } })
  fireEvent.change(field('company@example.com'), { target: { name: 'email', value: 'hr@acme.co.za' } })
  fireEvent.change(field('e.g., Technology, Healthcare, Finance'), { target: { name: 'industry', value: 'Technology' } })
  fireEvent.change(field('Full Name'), { target: { name: 'contact_person', value: 'Naledi Mokoena' } })
  fireEvent.change(field('+1 (555) 123-4567'), { target: { name: 'phone', value: '+27710000000' } })
}

describe('AssociateRequestForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders every field and the submit button', () => {
    renderPage()
    expect(screen.getByPlaceholderText('Your Company Name')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('company@example.com')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Full Name')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Submit Request' })).toBeInTheDocument()
  })

  it('lists every missing required field and does not call the API', () => {
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Submit Request' }))
    expect(screen.getByText('Company name is required')).toBeInTheDocument()
    expect(screen.getByText('Email is required')).toBeInTheDocument()
    expect(screen.getByText('Industry is required')).toBeInTheDocument()
    expect(screen.getByText('Contact person is required')).toBeInTheDocument()
    expect(screen.getByText('Phone number is required')).toBeInTheDocument()
    expect(api.post).not.toHaveBeenCalled()
  })

  it('rejects a malformed email', () => {
    renderPage()
    fireEvent.change(field('company@example.com'), { target: { name: 'email', value: 'not-an-email' } })
    // submit directly: the native email input blocks the click in jsdom before React runs
    fireEvent.submit(screen.getByRole('button', { name: 'Submit Request' }).closest('form'))
    expect(screen.getByText('Please enter a valid email address')).toBeInTheDocument()
    expect(api.post).not.toHaveBeenCalled()
  })

  it('clears a field error as soon as the user types in it', () => {
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: 'Submit Request' }))
    expect(screen.getByText('Company name is required')).toBeInTheDocument()
    fireEvent.change(field('Your Company Name'), { target: { name: 'company_name', value: 'A' } })
    expect(screen.queryByText('Company name is required')).not.toBeInTheDocument()
  })

  it('posts the form and shows the success screen', async () => {
    api.post.mockResolvedValue({ data: { success: true } })
    renderPage()
    fillValid()
    fireEvent.click(screen.getByRole('button', { name: 'Submit Request' }))

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith('/associate-request/submit', expect.objectContaining({
        email: 'hr@acme.co.za',
        company_name: 'Acme Software',
        contact_person: 'Naledi Mokoena',
      }))
    )
    expect(await screen.findByText('Request Submitted Successfully!')).toBeInTheDocument()
  })

  it('shows the server message when the request fails', async () => {
    api.post.mockRejectedValue({ response: { data: { message: 'Company already registered' } } })
    renderPage()
    fillValid()
    fireEvent.click(screen.getByRole('button', { name: 'Submit Request' }))
    expect(await screen.findByText('Company already registered')).toBeInTheDocument()
  })
})
