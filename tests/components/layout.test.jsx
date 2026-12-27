import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import DashboardLayout from '../../src/components/layout/DashboardLayout';
import Navbar from '../../src/components/layout/Navbar';
import ProtectedRoute from '../../src/components/layout/ProtectedRoute';
import useTab from '../../src/components/layout/useTab';
import { mockApi, renderApp, signInAs } from '../helpers';

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
  mockApi({ 'GET /auth/verify': {} });
});
// 
describe('ProtectedRoute', () => {
  const visit = () => renderApp(
    <Routes>
      <Route path="/company/dashboard" element={<ProtectedRoute role="associate"><p>Company area</p></ProtectedRoute>} />
      <Route path="/freelancer/dashboard" element={<p>Freelancer area</p>} />
      <Route path="/company/first-password" element={<p>Choose a password</p>} />
      <Route path="/login" element={<p>Sign in here</p>} />
    </Routes>,
    { route: '/company/dashboard' }
  );
  it.each([
    ['nobody', null, 'Sign in here'],
    ['a company', { user_type: 'associate' }, 'Company area'],
    ['another role', { user_type: 'freelancer' }, 'Freelancer area'],
    ['a company with a temporary password', { user_type: 'associate', has_changed_temp_password: false }, 'Choose a password'],
  ])('shows %s the right screen', (_name, user, text) => {
    if (user) signInAs(user);
    visit();
    expect(screen.getByText(text)).toBeInTheDocument();
  });
});

describe('DashboardLayout', () => {
  const sections = [{ title: 'Work', items: [{ id: 'one', label: 'One', icon: 'grid' }, { id: 'two', label: 'Two', icon: 'list', description: 'About two' }] }];
  const Screen = () => {
    const [tab, setTab] = useTab(sections);
    return <DashboardLayout portal="Test" sections={sections} badges={{ two: 3 }} active={tab} onSelect={setTab} user={{ name: 'Ann Lee', role: 'Company' }}>{`Panel ${tab}`}</DashboardLayout>;
  };
  it('opens the tab in the address and moves between tabs', () => {
    renderApp(<Screen />, { route: '/?tab=two' });
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Two');
    expect(screen.getByText('About two')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'One' }));
    expect(screen.getByText('Panel one')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'One' })).toHaveAttribute('aria-current', 'page');
  });
  it('falls back to the first tab, and shows what is waiting', () => {
    renderApp(<Screen />, { route: '/?tab=nope' });
    expect(screen.getByText('Panel one')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Two.*3.*waiting$/ })).toBeInTheDocument();
  });
  it('signs out and forgets the session', () => {
    signInAs({ user_type: 'associate' });
    renderApp(<Screen />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(localStorage.getItem('token')).toBeNull();
  });
});

describe('Navbar', () => {
  it('offers sign in to visitors and the dashboard to people signed in', () => {
    const { unmount } = renderApp(<Navbar />);
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument();
    unmount();
    signInAs({ user_type: 'admin' });
    renderApp(<Navbar />);
    expect(screen.getByRole('link', { name: 'Open dashboard' })).toHaveAttribute('href', '/admin/dashboard');
  });
});
