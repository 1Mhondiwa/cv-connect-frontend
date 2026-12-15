import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import VideoCallModal from '../src/components/VideoCallModal'

const interview = { request_title: 'Interview' }

const renderModal = (props = {}) =>
  render(
    <VideoCallModal isOpen onClose={vi.fn()} interview={interview} userType="freelancer" {...props} />
  )

const setMediaDevices = (getUserMedia) => {
  Object.defineProperty(navigator, 'mediaDevices', {
    value: getUserMedia ? { getUserMedia } : undefined,
    configurable: true,
  })
}

describe('VideoCallModal', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    setMediaDevices(undefined)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders nothing when closed', () => {
    const { container } = renderModal({ isOpen: false })
    expect(container.firstChild).toBeNull()
  })

  it('shows the interview title and who it is waiting for', () => {
    renderModal()
    expect(screen.getByText(/Video Interview - Interview/)).toBeInTheDocument()
    expect(screen.getByText(/Waiting for associate/)).toBeInTheDocument()
  })

  it('names the freelancer as the other participant for an associate', () => {
    renderModal({ userType: 'associate' })
    expect(screen.getByText(/Waiting for freelancer/)).toBeInTheDocument()
  })

  it('explains when the browser has no camera support', () => {
    renderModal()
    expect(screen.getByRole('alert')).toHaveTextContent(/does not support camera access/i)
  })

  it('explains when camera permission is denied', async () => {
    const denied = Object.assign(new Error('denied'), { name: 'NotAllowedError' })
    setMediaDevices(vi.fn().mockRejectedValue(denied))
    renderModal()
    expect(await screen.findByText(/access was denied/i)).toBeInTheDocument()
  })

  it('calls onClose from the close button', () => {
    const onClose = vi.fn()
    renderModal({ onClose })
    fireEvent.click(document.querySelector('.btn-close'))
    expect(onClose).toHaveBeenCalled()
  })

  it('shows the associate an end-for-everyone control and the freelancer a leave control', () => {
    const { unmount } = renderModal({ userType: 'associate' })
    expect(screen.getByTitle('End interview for everyone')).toBeInTheDocument()
    unmount()
    renderModal({ userType: 'freelancer' })
    expect(screen.getByTitle('Leave interview')).toBeInTheDocument()
  })
})
