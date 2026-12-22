import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import ProfilePanel from '../../src/features/profile/ProfilePanel';
import { profileCompletion } from '../../src/features/profile/completion';
import { createCv } from '../../src/features/profile/createCv';
import { mockApi, renderApp } from '../helpers';

vi.mock('socket.io-client', () => ({ io: () => ({ on: vi.fn(), off: vi.fn(), emit: vi.fn(), disconnect: vi.fn() }) }));

const PROFILE = {
  first_name: 'Nia', last_name: 'Test', email: 'nia@example.com', headline: 'Data Engineer', availability_status: 'available',
  skills: [{ freelancer_skill_id: 11, skill_id: 2, skill_name: 'Python', proficiency_level: 'Expert', years_experience: 5 }],
  cv: { original_filename: 'nia.pdf', stored_filename: 'x.pdf', parsed_data: { work_experience: [{ id: 'w1', title: 'Analyst', company: 'Acme', start_date: '2021' }], education: [] } },
};
const show = async (answers = {}, profile = PROFILE) => {
  const api = mockApi({ 'GET /freelancer/profile': { profile }, ...answers });
  renderApp(<ProfilePanel />);
  await screen.findByLabelText('Headline');
  return api;
};

beforeEach(() => vi.restoreAllMocks());

describe('ProfilePanel', () => {
  it('saves details and availability', async () => {
    const api = await show({ 'PUT /freelancer/profile': {}, 'PUT /freelancer/availability': {} });
    fireEvent.change(screen.getByLabelText('Headline'), { target: { value: 'Lead Data Engineer' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save profile' }));
    expect(await screen.findByText('Your profile was saved.')).toBeInTheDocument();
    expect(api.sent('PUT', '/freelancer/profile')[0]).toMatchObject({ first_name: 'Nia', headline: 'Lead Data Engineer' });
    fireEvent.change(screen.getByLabelText('Availability'), { target: { value: 'busy' } });
    await waitFor(() => expect(api.sent('PUT', '/freelancer/availability')).toEqual([{ availability_status: 'busy' }]));
  });
  it('edits a skill by the id of the entry, not of the skill', async () => {
    const api = await show({ 'PUT /freelancer/skills/11': {} });
    fireEvent.click(screen.getByRole('button', { name: 'Edit Python' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByLabelText(/Skill/)).toBeDisabled();
    fireEvent.change(within(dialog).getByLabelText('Years'), { target: { value: '6' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(api.sent('PUT', '/freelancer/skills/11')[0]).toMatchObject({ years_experience: '6', proficiency_level: 'Expert' }));
  });
  it('adds a job, and removes one after a question', async () => {
    const api = await show({ 'POST /freelancer/education': {}, 'DELETE /freelancer/work-experience/w1': {} });
    const education = screen.getByRole('heading', { name: 'Education' }).closest('.ui-card');
    fireEvent.click(within(education).getByRole('button', { name: 'Add' }));
    fireEvent.change(screen.getByLabelText(/Qualification/), { target: { value: 'BSc' } });
    fireEvent.change(screen.getByLabelText(/School/), { target: { value: 'City University' } });
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(api.sent('POST', '/freelancer/education')[0]).toMatchObject({ degree: 'BSc', institution: 'City University' }));
    fireEvent.click(screen.getByRole('button', { name: 'Remove Analyst' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Remove' }));
    await waitFor(() => expect(api.sent('DELETE', '/freelancer/work-experience/w1')).toHaveLength(1));
  });
  it('uploads a CV and refuses other files', async () => {
    const api = await show({ 'POST /freelancer/cv/upload': {}, 'GET /freelancer/activity': {} });
    const input = screen.getByLabelText(/Replace your CV/);
    fireEvent.change(input, { target: { files: [new File(['x'], 'me.png')] } });
    expect(await screen.findByRole('alert')).toHaveTextContent('PDF, Word or text');
    fireEvent.change(input, { target: { files: [new File(['x'], 'me.docx')] } });
    expect(await screen.findByText(/CV was uploaded/)).toBeInTheDocument();
    expect(api.sent('POST', '/freelancer/cv/upload')[0].get('cv').name).toBe('me.docx');
  });
  it('makes a CV from the profile for people who have none', async () => {
    const api = await show({ 'POST /freelancer/cv/upload': {} }, { ...PROFILE, cv: null });
    fireEvent.click(screen.getByRole('button', { name: /Use my profile/ }));
    await waitFor(() => expect(api.sent('POST', '/freelancer/cv/upload')).toHaveLength(1));
    expect(api.sent('POST', '/freelancer/cv/upload')[0].get('cv')).toMatchObject({ name: 'Nia Test CV.pdf', type: 'application/pdf' });
  });
});

describe('profileCompletion', () => {
  it('counts what is there and names what is missing', () => {
    expect(profileCompletion({})).toMatchObject({ percent: 0 });
    const { percent, missing } = profileCompletion(PROFILE);
    expect(percent).toBe(38);
    expect(missing).toContain('a phone number');
  });
});

describe('createCv', () => {
  it('writes real text and starts a new page when one is full', async () => {
    const jobs = Array.from({ length: 30 }, (_, index) => ({ title: `Job ${index}`, company: 'Acme', description: 'Work. '.repeat(60) }));
    const pdf = await createCv({ ...PROFILE, cv: { parsed_data: { work_experience: jobs } } });
    expect(pdf.getNumberOfPages()).toBeGreaterThan(2);
    expect(pdf.output()).toContain('Data Engineer');
  });
});
