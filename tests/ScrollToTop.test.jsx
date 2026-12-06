import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render } from '@testing-library/react'
import { MemoryRouter, Routes, Route, useNavigate } from 'react-router-dom'
import { act } from 'react'
import ScrollToTop from '../src/components/ScrollToTop'

const GoTo = ({ to }) => {
  const navigate = useNavigate()
  return (
    <button type="button" onClick={() => navigate(to)}>
      go
    </button>
  )
}

const renderAt = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ScrollToTop />
      <Routes>
        <Route path="*" element={<GoTo to="/somewhere-else" />} />
      </Routes>
    </MemoryRouter>
  )

describe('ScrollToTop', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.scrollTo = vi.fn()
  })

  it('renders nothing', () => {
    const { container } = render(
      <MemoryRouter>
        <ScrollToTop />
      </MemoryRouter>
    )
    expect(container.innerHTML).toBe('')
  })

  it('scrolls to the top on mount', () => {
    renderAt('/dashboard')
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0)
  })

  it('scrolls to the top again when the route changes', async () => {
    const { getByRole } = renderAt('/dashboard')
    expect(window.scrollTo).toHaveBeenCalledTimes(1)

    await act(async () => {
      getByRole('button', { name: 'go' }).click()
    })

    expect(window.scrollTo).toHaveBeenCalledTimes(2)
    expect(window.scrollTo).toHaveBeenLastCalledWith(0, 0)
  })
})
