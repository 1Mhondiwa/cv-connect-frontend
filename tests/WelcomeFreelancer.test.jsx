import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import WelcomeFreelancer from '../src/components/WelcomeFreelancer'

const mockLogout = vi.fn()
const mockNavigate = vi.fn()

vi.mock('../src/contexts/AuthContext', () => ({
  useAuth: () => ({ logout: mockLogout }),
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
    <MemoryRouter initialEntries={['/welcome-freelancer']}>
      <Routes>
        <Route path="/welcome-freelancer" element={<WelcomeFreelancer />} />
        <Route path="/freelancer-dashboard" element={<div>freelancer dashboard</div>} />
        <Route path="/" element={<div>home page</div>} />
      </Routes>
    </MemoryRouter>
  )

const pickFile = (container, name = 'Tapiwanashe_Mhondiwa_CV.pdf') => {
  const input = container.querySelector('input[type="file"]')
  const file = new File(['%PDF-1.4'], name, { type: 'application/pdf' })
  fireEvent.change(input, { target: { files: [file] } })
  return file
}

describe('WelcomeFreelancer', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('renders the welcome copy and the upload button', () => {
    renderPage()
    expect(screen.getByText('Welcome to CV-Connect!')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Upload Existing CV/i })).toBeInTheDocument()
  })

  it('uploads the chosen CV with the auth token and redirects', async () => {
    localStorage.setItem('token', 'tok-1')
    api.post.mockResolvedValue({ data: { message: 'CV uploaded and parsed.' } })
    const { container } = renderPage()
    pickFile(container)

    await waitFor(() =>
      expect(api.post).toHaveBeenCalledWith(
        '/freelancer/cv/upload',
        expect.any(FormData),
        expect.objectContaining({
          headers: expect.objectContaining({ Authorization: 'Bearer tok-1' }),
        })
      )
    )
    expect(await screen.findByText('CV uploaded and parsed.')).toBeInTheDocument()
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/freelancer-dashboard'), { timeout: 4000 })
  })

  it('shows the server message when the upload fails', async () => {
    api.post.mockRejectedValue({ response: { data: { message: 'Unsupported file type' } } })
    const { container } = renderPage()
    pickFile(container)
    expect(await screen.findByText('Unsupported file type')).toBeInTheDocument()
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('falls back to a generic error when the failure has no message', async () => {
    api.post.mockRejectedValue(new Error('network'))
    const { container } = renderPage()
    pickFile(container)
    expect(await screen.findByText(/Upload failed\. Please try again/i)).toBeInTheDocument()
  })

  it('logs out and returns home', () => {
    renderPage()
    fireEvent.click(screen.getByRole('button', { name: /Logout/i }))
    expect(mockLogout).toHaveBeenCalled()
    expect(mockNavigate).toHaveBeenCalledWith('/')
  })
})
