import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import CompanyApplication from '../../src/pages/CompanyApplication';
import CreateStaffAccount from '../../src/pages/CreateStaffAccount';
import FirstPassword from '../../src/pages/FirstPassword';
import ForgotPassword from '../../src/pages/ForgotPassword';
import Login from '../../src/pages/Login';
import Register from '../../src/pages/Register';
import ResetPassword from '../../src/pages/ResetPassword';
import { mockApi, refusal, renderApp, signInAs } from '../helpers';

const STRONG = 'Quiet!River84';
const input = (label) => screen.getByLabelText(label, { selector: 'input' });
const type = (label, value) => fireEvent.change(input(label), { target: { value } });
const typePassword = (value, again = value) => {
  type(/^(New p|P)assword/, value);
  type(/Type it again/, again);
};
const press = (name) => fireEvent.click(screen.getByRole('button', { name }));
const refuse = (status, message) => () => {
  throw refusal(status, message);
};

const visit = (page, route = '/page') => renderApp(
  <Routes>
    <Route path="/page" element={page} />
    <Route path="/login" element={<Login />} />
    <Route path="/company/dashboard" element={<p>Company area</p>} />
    <Route path="/freelancer/dashboard" element={<p>Freelancer area</p>} />
  </Routes>,
  { route }
);

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('Login', () => {
  it('signs in, keeps the session and opens the right dashboard', async () => {
    const api = mockApi({ 'POST /auth/login': { token: 'abc', user: { user_id: 2, user_type: 'freelancer' } } });
    visit(null, '/login');
    type(/^Email/, ' amara@demo.example ');
    type(/^Password/, 'secret');
    press('Sign in');
    expect(await screen.findByText('Freelancer area')).toBeInTheDocument();
    expect(api.sent('POST', '/auth/login')).toEqual([{ email: 'amara@demo.example', password: 'secret' }]);
    expect(localStorage.getItem('token')).toBe('abc');
  });
  it('says why sign-in was refused', async () => {
    mockApi({ 'POST /auth/login': refuse(401, 'Invalid email or password') });
    visit(null, '/login');
    type(/^Email/, 'a@b.c');
    type(/^Password/, 'wrong');
    press('Sign in');
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });
  it('opens the demo with one press', async () => {
    const api = mockApi({ 'POST /auth/demo': { token: 'demo', user: { user_id: 3, user_type: 'associate', has_changed_temp_password: true } } });
    visit(null, '/login');
    press('Try it as a company');
    expect(await screen.findByText('Company area')).toBeInTheDocument();
    expect(api.sent('POST', '/auth/demo')).toEqual([{ role: 'associate' }]);
  });
});

describe('Register', () => {
  const fill = () => {
    type(/First name/, 'Nia');
    type(/Last name/, 'Test');
    type(/Email/, 'nia@example.com');
    type(/Phone/, '+27 (82) 555-0199');
  };
  it('creates the account and continues at sign in', async () => {
    const api = mockApi({ 'POST /auth/register': { success: true } });
    visit(<Register />);
    fill();
    typePassword(STRONG);
    press('Create account');
    expect(await screen.findByText(/account is ready/)).toBeInTheDocument();
    expect(api.sent('POST', '/auth/register')).toEqual([{ first_name: 'Nia', last_name: 'Test', email: 'nia@example.com', phone: '+27825550199', password: STRONG }]);
  });
  it.each([
    ['a weak password', 'quiet', 'quiet', /meets every rule/],
    ['two different passwords', STRONG, 'Other!River84', /passwords are different/],
  ])('refuses %s without asking the API', async (_name, first, second, message) => {
    const api = mockApi();
    visit(<Register />);
    fill();
    typePassword(first, second);
    press('Create account');
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(api.calls).toHaveLength(0);
  });
  it('ticks off password rules and can show the password', () => {
    mockApi();
    visit(<Register />);
    type(/^Password/, 'Abc1');
    expect(screen.getByText('A number')).toHaveClass('is-met');
    expect(screen.getByText('A symbol')).not.toHaveClass('is-met');
    fireEvent.click(screen.getByLabelText('Show password'));
    expect(input(/^Password/)).toHaveAttribute('type', 'text');
  });
});

describe('forgotten passwords', () => {
  it('never says whether the address has an account', async () => {
    const api = mockApi({ 'POST /auth/request-reset': { success: true } });
    visit(<ForgotPassword />);
    type(/Email/, ' nia@example.com ');
    press('Send the link');
    expect(await screen.findByText(/If that address has an account/)).toBeInTheDocument();
    expect(api.sent('POST', '/auth/request-reset')).toEqual([{ email: 'nia@example.com' }]);
  });
  it('sets a new password with the token from the link', async () => {
    const api = mockApi({ 'POST /auth/reset-password': { success: true } });
    visit(<ResetPassword />, '/page?token=t0k');
    typePassword(STRONG);
    press('Change password');
    expect(await screen.findByText(/password was changed/)).toBeInTheDocument();
    expect(api.sent('POST', '/auth/reset-password')).toEqual([{ token: 't0k', password: STRONG }]);
  });
  it('explains a link without a token', () => {
    mockApi();
    visit(<ResetPassword />);
    expect(screen.getByRole('alert')).toHaveTextContent('not complete');
  });
});

describe('FirstPassword', () => {
  it('replaces the temporary password and lets the company in', async () => {
    signInAs({ user_type: 'associate', has_changed_temp_password: false });
    const api = mockApi({ 'GET /auth/verify': {}, 'POST /auth/change-password': { success: true } });
    visit(<FirstPassword />);
    type(/Current password/, 'Temp!Pass1');
    typePassword(STRONG);
    press('Change password');
    expect(await screen.findByText('Company area')).toBeInTheDocument();
    expect(api.sent('POST', '/auth/change-password')).toEqual([{ oldPassword: 'Temp!Pass1', newPassword: STRONG }]);
    expect(JSON.parse(localStorage.getItem('user')).has_changed_temp_password).toBe(true);
  });
});

describe('CreateStaffAccount', () => {
  it.each([['admin', '/auth/create-admin', []], ['staff', '/auth/create-ecs-employee', ['First name', 'Last name', 'Phone', 'Department', 'Position']]])(
    'creates %s accounts with the secret key', async (kind, path, extra) => {
      const api = mockApi({ [`POST ${path}`]: { success: true } });
      visit(<CreateStaffAccount kind={kind} />);
      extra.forEach((label) => type(new RegExp(label), 'x'));
      type(/Email/, 'boss@example.com');
      typePassword(STRONG);
      type(/Secret key/, 'key');
      press('Create account');
      await waitFor(() => expect(api.sent('POST', path)).toHaveLength(1));
      expect(api.sent('POST', path)[0]).toMatchObject({ email: 'boss@example.com', secretKey: 'key' });
      expect(api.sent('POST', path)[0]).not.toHaveProperty('confirmPassword');
    }
  );
});

describe('CompanyApplication', () => {
  it('sends the application and confirms it', async () => {
    const api = mockApi({ 'POST /associate-request/submit': { success: true } });
    visit(<CompanyApplication />);
    [[/^Company/, 'Acme'], [/Industry/, 'Retail'], [/Contact person/, 'Lee'], [/Email/, 'lee@acme.example'], [/Phone/, '+27825550100']].forEach(([label, value]) => type(label, value));
    press('Send application');
    expect(await screen.findByText('Your application was sent')).toBeInTheDocument();
    expect(api.sent('POST', '/associate-request/submit')[0]).toMatchObject({ company_name: 'Acme', contact_person: 'Lee' });
  });
});
