import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import AnalyticsPanel from '../../src/features/admin/AnalyticsPanel';
import ApplicationsPanel from '../../src/features/admin/ApplicationsPanel';
import CompaniesPanel from '../../src/features/admin/CompaniesPanel';
import FreelancersPanel from '../../src/features/admin/FreelancersPanel';
import SystemReport from '../../src/features/admin/SystemReport';
import TalentRequestsPanel from '../../src/features/admin/TalentRequestsPanel';
import StaffDashboard from '../../src/pages/StaffDashboard';
import { mockApi, renderApp, signInAs } from '../helpers';

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('StaffDashboard', () => {
  const answers = {
    'GET /auth/verify': {},
    'GET /admin/stats': { stats: { users: { freelancer: 10, associate: 3 }, associate_requests: { pending: 2 }, freelancer_availability: { available: 8 } } },
    'GET /hiring/stats': { stats: { total_hires: 4, active_projects: 3 } },
    'GET /admin/associate-requests': { requests: [{ status: 'pending' }, { status: 'completed' }] },
    'GET /hiring/recent-hires': { hires: [] },
  };
  it('counts what is waiting, and gives reports to administrators only', async () => {
    mockApi(answers);
    signInAs({ user_type: 'ecs_employee' });
    const { unmount } = renderApp(<StaffDashboard />);
    expect(await screen.findByRole('button', { name: /Applications\s*2/i })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /Requests\s*1/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Analytics' })).toBeNull();
    unmount();
    signInAs({ user_type: 'admin' });
    renderApp(<StaffDashboard />);
    expect(screen.getByRole('button', { name: 'Analytics' })).toBeInTheDocument();
  });
});

describe('ApplicationsPanel', () => {
  const application = { request_id: 8, company_name: 'Acme', contact_person: 'Lee', email: 'lee@acme.example', industry: 'Retail', status: 'pending', created_at: '2026-12-01' };
  it('approves with a strong temporary password', async () => {
    const api = mockApi({ 'GET /associate-request/requests': { requests: [application] }, 'PUT /associate-request/requests/8/review': {} });
    renderApp(<ApplicationsPanel />);
    fireEvent.click(await screen.findByRole('button', { name: 'Review' }));
    const password = screen.getByLabelText(/Temporary password/);
    fireEvent.change(password, { target: { value: 'weak' } });
    fireEvent.submit(password.form);
    expect(await screen.findByRole('alert')).toHaveTextContent('8 characters');
    fireEvent.change(password, { target: { value: 'Start!Here92' } });
    fireEvent.submit(password.form);
    await waitFor(() => expect(api.sent('PUT', '/associate-request/requests/8/review')).toEqual([{ status: 'approved', password: 'Start!Here92', review_notes: '' }]));
  });
});

describe('CompaniesPanel', () => {
  it('asks before it locks a company out', async () => {
    const api = mockApi({ 'GET /admin/associates': { associates: [{ associate_id: 1, user_id: 21, company_name: 'Acme', is_active: true }] }, 'PUT /admin/users/21/toggle-active': {} });
    renderApp(<CompaniesPanel />);
    fireEvent.click(await screen.findByRole('button', { name: 'Deactivate' }));
    expect(api.sent('PUT', '/admin/users/21/toggle-active')).toHaveLength(0);
    fireEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Deactivate' }));
    await waitFor(() => expect(api.sent('PUT', '/admin/users/21/toggle-active')).toHaveLength(1));
  });
});

describe('FreelancersPanel', () => {
  const freelancer = {
    freelancer_id: 7, first_name: 'Nia', last_name: 'Mokoena', email: 'nia@example.com', headline: 'Data Engineer',
    skills: [{ skill_name: 'Python' }], years_experience: 4, hourly_rate: 450, availability_status: 'available',
    is_approved: false, profile_picture_url: null,
  };
  it('lets staff save private notes and approve a profile', async () => {
    const api = mockApi({
      'GET /admin/freelancers': { freelancers: [freelancer] },
      'GET /admin/freelancers/7/profile': { freelancer: {
        ...freelancer, phone: '0820000000', address: 'Johannesburg', summary: 'Builds reliable data pipelines.', created_at: '2026-11-01',
        completed_jobs: [], admin_notes: '', cv: { original_filename: 'nia.pdf', stored_filename: 'stored.pdf', parsed_data: { work_experience: [], education: [] } },
      } },
      'PUT /admin/freelancers/7/notes': {},
      'PUT /admin/freelancers/7/approve': {},
    });
    renderApp(<FreelancersPanel />);
    fireEvent.click(await screen.findByRole('button', { name: 'View' }));
    const dialog = await screen.findByRole('dialog');
    expect(await within(dialog).findByRole('heading', { name: 'Nia Mokoena' })).toBeInTheDocument();
    fireEvent.change(within(dialog).getByLabelText('Notes'), { target: { value: 'Strong Laravel and SQL work.' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save notes' }));
    expect(await screen.findByText('Notes saved.')).toBeInTheDocument();
    expect(api.sent('PUT', '/admin/freelancers/7/notes')).toEqual([{ notes: 'Strong Laravel and SQL work.' }]);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Approve profile' }));
    await waitFor(() => expect(api.sent('PUT', '/admin/freelancers/7/approve')).toEqual([{}]));
    expect(await screen.findByText('Freelancer approved.')).toBeInTheDocument();
  });
});

describe('TalentRequestsPanel', () => {
  const request = (overrides) => ({
    request_id: 11, title: 'Build a booking portal', description: 'Replace the manual booking sheet.',
    required_skills: ['React', 'PostgreSQL'], min_experience: 3, preferred_location: 'Johannesburg',
    budget_range: 'R45 000 - R60 000', urgency_level: 'high', status: 'pending', created_at: '2026-12-18',
    company_name: 'Northgate Logistics', associate_email: 'ops@northgate.example', recommendation_count: 0, ...overrides,
  });
  const person = (overrides) => ({
    freelancer_id: 7, first_name: 'Nia', last_name: 'Mokoena', headline: 'Full-stack engineer',
    skills: [{ skill_name: 'React' }, { skill_name: 'PostgreSQL' }], years_experience: 4,
    availability_status: 'available', profile_picture_url: null, ...overrides,
  });
  it('filters companies\' requests and recommends an available person as the best match', async () => {
    const api = mockApi({
      'GET /admin/associate-requests': { requests: [
        request(),
        request({ request_id: 12, title: 'Maintain the staff intranet', status: 'completed', recommendation_count: 1 }),
      ] },
      'GET /admin/freelancers': { freelancers: [
        person(),
        person({ freelancer_id: 8, first_name: 'Sipho', last_name: 'Dlamini', skills: [{ skill_name: 'React' }], availability_status: 'busy' }),
      ] },
      'POST /admin/associate-requests/11/recommendations': {},
    });
    renderApp(<TalentRequestsPanel />);
    expect(await screen.findByText('Build a booking portal')).toBeInTheDocument();
    expect(screen.getByText('Maintain the staff intranet')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Recommend/ })).toHaveLength(1);

    fireEvent.change(screen.getByLabelText('Show'), { target: { value: 'pending' } });
    expect(screen.queryByText('Maintain the staff intranet')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Recommend people' }));

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('heading', { name: 'Recommend people for “Build a booking portal”' })).toBeInTheDocument();
    expect(await within(dialog).findByText('Nia Mokoena')).toBeInTheDocument();
    expect(within(dialog).queryByText('Sipho Dlamini')).toBeNull();
    fireEvent.change(within(dialog).getByLabelText('Show'), { target: { value: 'no' } });
    expect(within(dialog).getByText('Sipho Dlamini')).toBeInTheDocument();

    const card = within(dialog).getByText('Nia Mokoena').closest('article');
    fireEvent.click(within(card).getByRole('button', { name: 'Choose' }));
    fireEvent.click(within(card).getByRole('button', { name: 'Best match' }));
    fireEvent.change(within(dialog).getByLabelText('Why you suggest them'), { target: { value: 'Built a booking portal with React and PostgreSQL.' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Recommend 1 freelancer' }));

    await waitFor(() => expect(api.sent('POST', '/admin/associate-requests/11/recommendations')).toEqual([{
      freelancer_ids: [7], admin_notes: 'Built a booking portal with React and PostgreSQL.', highlighted_freelancers: [7],
    }]));
    expect(await screen.findByText('Northgate Logistics can now see your recommendations.')).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });
});

describe('AnalyticsPanel', () => {
  const day = (index, freelancers) => ({ date: `2026-10-${String(index + 1).padStart(2, '0')}`, freelancers, associates: 0, cv_uploads: 0, messages: 0, hires: 0, desktop_visits: 0, mobile_visits: 0 });
  it('groups a long period by week without losing anything', async () => {
    mockApi({ 'GET /admin/analytics': { data: { days: 90, daily: Array.from({ length: 16 }, (_, index) => day(index, 1)), accounts: [{ type: 'associate', count: 3 }], skills: [], interviews: { total: 0, completed: 0, hire: 0, maybe: 0, no_hire: 0 } } } });
    renderApp(<AnalyticsPanel />);
    const table = await screen.findByRole('table', { name: 'New accounts', hidden: true });
    const weeks = within(table).getAllByRole('row', { hidden: true }).slice(1).map((row) => within(row).getAllByRole('cell', { hidden: true }).map((cell) => cell.textContent));
    expect(weeks).toEqual([['1 Oct 2026', '2', '0'], ['3 Oct 2026', '7', '0'], ['10 Oct 2026', '7', '0']]);
    expect(screen.getAllByText('Nothing in this period').length).toBeGreaterThan(3);
  });
});

describe('SystemReport', () => {
  it('shows measured values and says when nothing could be measured', async () => {
    mockApi({ 'GET /admin/reports': { data: {
      generated_at: '2026-12-22T10:00:00Z', accounts: { total: 19, new_30d: 9, active_7d: 5 }, messages: { today: 1, last_7d: 2, conversations_30d: 3 },
      hiring: { requests: 0, requests_answered: 0, median_hours_to_answer: null, interviews: 0, interviews_completed: 0, hires: 0, active_contracts: 0 },
      system: { database_ms: 2.84, database_mb: 10, memory_mb: 109, uptime_seconds: 3700 }, messages_to_review: [],
    } } });
    renderApp(<SystemReport />);
    expect(await screen.findByText('2.8 ms')).toBeInTheDocument();
    expect(screen.getByText('1 h 1 min')).toBeInTheDocument();
    expect(screen.queryByText('Typical time to answer')).toBeNull();
    expect(screen.getByText('Nothing to review')).toBeInTheDocument();
  });
});
