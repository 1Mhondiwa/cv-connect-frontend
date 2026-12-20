import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('../src/utils/axios', () => ({ API_BASE_URL: 'http://api.test' }))

let tracker

beforeEach(async () => {
  vi.resetModules()
  localStorage.clear()
  sessionStorage.clear()
  global.fetch = vi.fn().mockResolvedValue({ ok: true })
  tracker = (await import('../src/utils/visitorTracking')).default
  // the module tracks the current page on import; start each test from a clean slate
  global.fetch.mockClear()
  sessionStorage.clear()
})

describe('WebVisitorTracker', () => {
  it('creates a session id once and reuses it', async () => {
    const first = localStorage.getItem('visitor_session_id')
    expect(first).toMatch(/^web_\d+_/)
    vi.resetModules()
    const again = (await import('../src/utils/visitorTracking')).default
    expect(again.sessionId).toBe(first)
  })

  it('posts a visit with the auth header when a token exists', async () => {
    localStorage.setItem('token', 'tok-1')
    await tracker.trackVisit('/profile')

    expect(global.fetch).toHaveBeenCalledWith('http://api.test/api/visitor/track', expect.objectContaining({
      method: 'POST',
      headers: expect.objectContaining({ Authorization: 'Bearer tok-1' }),
    }))
    const body = JSON.parse(global.fetch.mock.calls[0][1].body)
    expect(body.page_visited).toBe('/profile')
    expect(body.session_id).toBe(tracker.sessionId)
  })

  it('omits the auth header when there is no token', async () => {
    await tracker.trackVisit('/about')
    expect(global.fetch.mock.calls[0][1].headers.Authorization).toBe('')
  })

  it('records the page after a successful track and skips the duplicate', async () => {
    await tracker.trackVisit('/about')
    expect(sessionStorage.getItem('last_tracked_page')).toBe('/about')
    await tracker.trackVisit('/about')
    expect(global.fetch).toHaveBeenCalledTimes(1)
  })

  it('tracks the same page again when a user id is passed', async () => {
    await tracker.trackVisit('/about')
    await tracker.trackVisit('/about', 7)
    expect(global.fetch).toHaveBeenCalledTimes(2)
  })

  it('does not record the page when the request fails', async () => {
    global.fetch.mockResolvedValue({ ok: false })
    await tracker.trackVisit('/contact')
    expect(sessionStorage.getItem('last_tracked_page')).toBeNull()
  })

  it('never throws when the network fails', async () => {
    global.fetch.mockRejectedValue(new Error('offline'))
    await expect(tracker.trackVisit('/x')).resolves.toBeUndefined()
  })

  it('skips API and file paths in trackCurrentPage', async () => {
    window.history.pushState({}, '', '/api/users')
    tracker.trackCurrentPage()
    window.history.pushState({}, '', '/logo.png')
    tracker.trackCurrentPage()
    expect(global.fetch).not.toHaveBeenCalled()
  })
})
