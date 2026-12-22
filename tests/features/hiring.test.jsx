import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import MyContracts from '../../src/features/hiring/MyContracts';
import MyRequests from '../../src/features/requests/MyRequests';
import RecommendModal from '../../src/features/requests/RecommendModal';
import RequestForm from '../../src/features/requests/RequestForm';
import { mockApi, refusal, renderApp } from '../helpers';

const REQUEST = { request_id: 5, title: 'Checkout', description: 'Rebuild it', required_skills: ['React', 'Node.js'], min_experience: 3, urgency_level: 'high', status: 'provided', recommendation_count: 2, created_at: '2026-12-01', company_name: 'Acme' };
const PERSON = { recommendation_id: 1, freelancer_id: 9, first_name: 'Amara', last_name: 'Okafor', headline: 'Developer', availability_status: 'available', hourly_rate: 650, is_highlighted: true, completed_jobs: [], associate_response: null };
const PEOPLE = '/associate/freelancer-requests/5/recommendations';
const pdf = new File(['%PDF'], 'contract.pdf', { type: 'application/pdf' });

const type = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const press = async (name) => fireEvent.click(await screen.findByRole('button', { name }));

beforeEach(() => vi.restoreAllMocks());

const openPeople = async (answers = {}) => {
  const api = mockApi({ 'GET /associate/freelancer-requests': { requests: [REQUEST] }, [`GET ${PEOPLE}`]: { recommendations: [PERSON] }, ...answers });
  const onOpenConversation = vi.fn();
  renderApp(<MyRequests onCreate={vi.fn()} onOpenConversation={onOpenConversation} />);
  await press('See 2 recommendations');
  await screen.findByText('Amara Okafor');
  return { api, onOpenConversation };
};

describe('RequestForm', () => {
  it('sends the fields the API reads, with skills as a list', async () => {
    const api = mockApi({ 'GET /search/skills': { skills: [{ name: 'React' }] }, 'POST /associate/freelancer-request': { success: true } });
    const onSent = vi.fn();
    renderApp(<RequestForm onSent={onSent} />);
    type(/Title/, 'Checkout');
    type(/What needs/, 'Rebuild it');
    type(/^Skills/, 'React, Node.js');
    type(/Location/, 'Remote');
    await press('Send request');
    await waitFor(() => expect(onSent).toHaveBeenCalled());
    expect(api.sent('POST', '/associate/freelancer-request')[0]).toMatchObject({ title: 'Checkout', required_skills: ['React', 'Node.js'], preferred_location: 'Remote', min_experience: 0, urgency_level: 'normal' });
  });
});

describe('from recommendation to hire', () => {
  it('records an answer', async () => {
    const { api } = await openPeople({ 'POST /associate/freelancer-requests/5/respond': {} });
    await press('Not a fit');
    await waitFor(() => expect(api.sent('POST', '/associate/freelancer-requests/5/respond')).toEqual([{ freelancer_id: 9, response: 'not_interested', notes: '' }]));
  });
  it('opens a conversation', async () => {
    const { onOpenConversation } = await openPeople({ 'POST /message/conversations': { conversation: { conversation_id: 7 } }, 'GET /message/conversations': { conversations: [] } });
    await press('Message');
    await waitFor(() => expect(onOpenConversation).toHaveBeenCalledWith(7));
  });
  it('invites to an interview at the same moment everywhere', async () => {
    const { api } = await openPeople({ 'POST /interview/schedule': {} });
    await press('Interview');
    type(/Date and time/, '2030-01-02T10:30');
    fireEvent.submit(screen.getByLabelText(/Date and time/).form);
    await waitFor(() => expect(api.sent('POST', '/interview/schedule')).toHaveLength(1));
    expect(api.sent('POST', '/interview/schedule')[0]).toMatchObject({ request_id: 5, freelancer_id: 9, scheduled_date: new Date('2030-01-02T10:30').toISOString(), duration_minutes: 60 });
  });

  const fillHire = (contract, end = '2030-03-01') => {
    type(/^Rate/, '600');
    type(/Starts/, '2030-01-04');
    type(/Ends/, end);
    fireEvent.change(screen.getByLabelText(/^Contract/), { target: { files: [contract] } });
    fireEvent.submit(screen.getByLabelText(/^Rate/).form);
  };
  it('hires with the contract attached', async () => {
    const { api } = await openPeople({ 'POST /hiring/hire': {} });
    await press('Hire');
    fillHire(pdf);
    expect(await screen.findByText(/Amara is hired/)).toBeInTheDocument();
    const [form] = api.sent('POST', '/hiring/hire');
    expect(Object.fromEntries(form)).toMatchObject({ request_id: '5', freelancer_id: '9', project_title: 'Checkout', agreed_rate: '600', rate_type: 'hourly' });
    expect(form.get('contract_pdf').name).toBe('contract.pdf');
  });
  it.each([
    ['a file that is not a PDF', new File(['x'], 'a.png', { type: 'image/png' }), undefined, /choose a PDF/],
    ['an end before the start', pdf, '2030-01-01', /end date must be after/],
  ])('refuses %s before sending anything', async (_name, contract, end, message) => {
    const { api } = await openPeople();
    await press('Hire');
    fillHire(contract, end);
    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(api.sent('POST', '/hiring/hire')).toHaveLength(0);
  });
  it('shows the reason when the API refuses', async () => {
    await openPeople({ 'POST /hiring/hire': () => { throw refusal(400, 'Please choose a later start date.'); } });
    await press('Hire');
    fillHire(pdf);
    expect(await screen.findByRole('alert')).toHaveTextContent('later start date');
  });
});

describe('RecommendModal', () => {
  it('puts the best skill match first and sends the chosen people', async () => {
    const skill = (skill_name) => ({ skill_name });
    const base = { availability_status: 'available', experience_years: 4, headline: 'Dev' };
    const api = mockApi({
      'GET /admin/freelancers': { freelancers: [
        { ...base, freelancer_id: 1, first_name: 'Weak', last_name: 'Match', skills: [skill('Python')] },
        { ...base, freelancer_id: 2, first_name: 'Good', last_name: 'Match', skills: [skill('react'), skill('Node.js')] },
        { ...base, freelancer_id: 3, first_name: 'Not', last_name: 'Free', skills: [skill('React')], availability_status: 'unavailable' },
      ] },
      'POST /admin/associate-requests/5/recommendations': {},
    });
    const onClose = vi.fn();
    renderApp(<RecommendModal request={REQUEST} onClose={onClose} />);
    await screen.findByText('Good Match');
    const cards = screen.getAllByRole('article');
    expect(cards.map((card) => within(card).getByRole('heading').textContent)).toEqual(['Good Match', 'Weak Match']);
    fireEvent.click(within(cards[0]).getByRole('button', { name: 'Choose' }));
    fireEvent.click(within(cards[0]).getByRole('button', { name: 'Best match' }));
    await press('Recommend 1 freelancer');
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(api.sent('POST', '/admin/associate-requests/5/recommendations')).toEqual([{ freelancer_ids: [2], admin_notes: '', highlighted_freelancers: [2] }]);
  });
});

describe('MyContracts', () => {
  it('uploads the signed copy and rejects other files', async () => {
    const api = mockApi({
      'GET /freelancer/hiring/history': { hiring_history: [{ hire_id: 3, project_title: 'Portal', company_name: 'Acme', status: 'active', agreed_rate: 650, rate_type: 'hourly', contract_pdf_path: '/uploads/c.pdf' }] },
      'POST /freelancer/contract/3/upload-signed': {},
    });
    renderApp(<MyContracts />);
    const input = await screen.findByLabelText('Upload signed copy');
    fireEvent.change(input, { target: { files: [new File(['x'], 'a.txt', { type: 'text/plain' })] } });
    expect(await screen.findByText('Please choose a PDF file.')).toBeInTheDocument();
    fireEvent.change(input, { target: { files: [pdf] } });
    expect(await screen.findByText('Your signed contract was sent.')).toBeInTheDocument();
    expect(api.sent('POST', '/freelancer/contract/3/upload-signed')).toHaveLength(1);
  });
});
