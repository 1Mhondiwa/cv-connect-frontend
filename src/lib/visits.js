import api from './api';

const SESSION = 'visitor_session_id';

const sessionId = () => {
  let id = localStorage.getItem(SESSION);
  if (!id) {
    id = `web_${crypto.randomUUID()}`;
    localStorage.setItem(SESSION, id);
  }
  return id;
};

// Counts a page view for the admin's visitor chart. Nobody waits for it, and
// a failure must never reach the visitor.
export const countVisit = (path) =>
  api.post('/visitor/track', {
    page_visited: path,
    session_id: sessionId(),
    device_type: window.matchMedia('(max-width: 767px)').matches ? 'mobile' : 'desktop',
    referrer: document.referrer || null,
  }).catch(() => {});
