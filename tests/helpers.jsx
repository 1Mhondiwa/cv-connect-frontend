import { render } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { NotifyProvider } from '../src/components/ui';
import { AuthProvider } from '../src/contexts/AuthContext';
import api from '../src/lib/api';
import { createQueryClient } from '../src/lib/queries';

// Answers API calls from a list such as { 'GET /interview': { interviews: [] } }.
// A function receives the request body; what it throws is the refusal.
export const mockApi = (answers = {}) => {
  const calls = [];
  const reply = (method) => async (path, body) => {
    calls.push({ method, path, body });
    const answer = answers[`${method} ${path}`];
    if (answer === undefined) throw refusal(404, `No answer for ${method} ${path}`);
    return { data: typeof answer === 'function' ? answer(body) : answer };
  };
  vi.spyOn(api, 'get').mockImplementation(async (path) => reply('GET')(path));
  vi.spyOn(api, 'post').mockImplementation(reply('POST'));
  vi.spyOn(api, 'put').mockImplementation(reply('PUT'));
  vi.spyOn(api, 'delete').mockImplementation(async (path) => reply('DELETE')(path));
  return { calls, sent: (method, path) => calls.filter((call) => call.method === method && call.path === path).map((call) => call.body) };
};

export const refusal = (status, message) =>
  Object.assign(new Error(message), { isAxiosError: true, response: { status, data: { success: false, message } } });

export const signInAs = (user) => {
  localStorage.setItem('token', 'test-token');
  localStorage.setItem('user', JSON.stringify({ user_id: 1, email: 'person@example.com', has_changed_temp_password: true, ...user }));
};

export const renderApp = (ui, { route = '/' } = {}) =>
  render(
    <QueryClientProvider client={createQueryClient({ retry: false })}>
      <AuthProvider>
        <NotifyProvider>
          <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        </NotifyProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
