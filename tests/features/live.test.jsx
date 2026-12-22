import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import InterviewsPanel from '../../src/features/interviews/InterviewsPanel';
import { useLiveInterviews } from '../../src/features/interviews/useLiveInterviews';
import MessagesPanel from '../../src/features/messages/MessagesPanel';
import { useMessages } from '../../src/features/messages/useMessages';
import FreelancerDashboard from '../../src/pages/FreelancerDashboard';
import { mockApi, renderApp, signInAs } from '../helpers';

// A stand-in for the live connection that a test can speak through
const live = vi.hoisted(() => {
  const listeners = new Map();
  return {
    sent: [],
    connected: true,
    on: (event, handler) => listeners.set(event, [...(listeners.get(event) || []), handler]),
    off: (event, handler) => listeners.set(event, (listeners.get(event) || []).filter((item) => item !== handler)),
    emit(...message) { this.sent.push(message); },
    receive: (event, data) => (listeners.get(event) || []).forEach((handler) => handler(data)),
  };
});
vi.mock('socket.io-client', () => ({ io: () => live }));

beforeEach(() => {
  vi.restoreAllMocks();
  live.sent.length = 0;
});

describe('messages', () => {
  const Chat = ({ isOpen = true }) => {
    const chat = useMessages({ userId: 1, isOpen });
    return <><p>Unread: {chat.unread}</p><MessagesPanel chat={chat} userId={1} /></>;
  };
  const message = (id, content, sender = 2) => ({ message_id: id, conversation_id: 7, sender_id: sender, content, sent_at: '2026-12-01T10:00:00Z' });
  const start = async () => {
    const conversation = { conversation_id: 7, freelancer_name: 'Amara Okafor', last_message: 'Hi', unread_count: 1 };
    const api = mockApi({
      'GET /message/conversations': () => ({ conversations: [{ ...conversation }] }),
      'GET /message/conversations/7/messages': { messages: [message(1, 'Hi')] },
      'POST /message/conversations/7/messages': ({ content }) => ({ data: message(2, content, 1) }),
      'PUT /message/conversations/7/read': () => { conversation.unread_count = 0; return {}; },
      'DELETE /message/messages/2': {},
    });
    renderApp(<Chat />);
    expect(await screen.findByText('Unread: 1')).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Amara Okafor/ }));
    await screen.findByRole('log');
    return api;
  };

  it('marks an open conversation as read', async () => {
    await start();
    expect(await screen.findByText('Unread: 0')).toBeInTheDocument();
  });
  it('sends, shows the message once, and deletes it after a question', async () => {
    const api = await start();
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Hello there' } });
    expect(live.sent).toContainEqual(['typing', { conversation_id: 7, typing: true }]);
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    await screen.findByText('Hello there');
    // The server also announces it over the live connection
    await act(async () => live.receive('receive_message', message(2, 'Hello there', 1)));
    expect(screen.getAllByText('Hello there')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Delete message' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(screen.queryByText('Hello there')).toBeNull());
    expect(api.sent('DELETE', '/message/messages/2')).toHaveLength(1);
  });
  it('shows typing, then the message that arrives', async () => {
    await start();
    await act(async () => live.receive('user_typing', { conversation_id: 7, typing: true }));
    expect(screen.getByText(/is typing/)).toBeInTheDocument();
    await act(async () => live.receive('receive_message', message(3, 'On my way')));
    expect(screen.getByText('On my way')).toBeInTheDocument();
    expect(screen.queryByText(/is typing/)).toBeNull();
  });
  it('removes a message the other person deleted', async () => {
    await start();
    await act(async () => live.receive('message_deleted', { conversation_id: 7, message_id: 1 }));
    await waitFor(() => expect(screen.getByRole('log')).toBeEmptyDOMElement());
  });
});

describe('interviews', () => {
  const interview = { interview_id: 4, request_title: 'Checkout', status: 'scheduled', interview_type: 'video', duration_minutes: 45, scheduled_date: '2030-01-02T10:00:00Z', freelancer_first_name: 'Amara', freelancer_last_name: 'Okafor', associate_company: 'Acme', feedback: [] };
  const Panel = ({ userType }) => {
    useLiveInterviews();
    return <InterviewsPanel userType={userType} />;
  };
  const show = (userType, changes = {}, answers = {}) => {
    const item = { ...interview, ...changes };
    const api = mockApi({ 'GET /interview': () => ({ interviews: [{ ...item }] }), ...answers });
    renderApp(<Panel userType={userType} />);
    return { api, item };
  };

  it('lets a freelancer accept', async () => {
    const { api } = show('freelancer', {}, { 'POST /interview/respond': {} });
    fireEvent.click(await screen.findByRole('button', { name: 'Accept' }));
    await waitFor(() => expect(api.sent('POST', '/interview/respond')).toEqual([{ interview_id: 4, response: 'accepted' }]));
    expect(screen.queryByRole('button', { name: 'Start interview' })).toBeNull();
  });
  it('shows "Join call" as soon as the company starts', async () => {
    const { item } = show('freelancer', { status: 'accepted' });
    await screen.findByText('Accepted', { selector: '.ui-badge' });
    expect(screen.queryByRole('button', { name: 'Join call' })).toBeNull();
    item.status = 'in_progress';
    await act(async () => live.receive('interview_updated', {}));
    expect(await screen.findByRole('button', { name: 'Join call' })).toBeInTheDocument();
  });
  it('catches up when the connection opens after a change', async () => {
    const { item } = show('freelancer', { status: 'accepted' });
    await screen.findByText('Accepted', { selector: '.ui-badge' });
    item.status = 'in_progress';
    await act(async () => live.receive('connect'));
    expect(await screen.findByRole('button', { name: 'Join call' })).toBeInTheDocument();
  });
  it('notices a call that starts while another tab is open', async () => {
    const item = { ...interview, status: 'accepted' };
    const { sent } = mockApi({ 'GET /interview': () => ({ interviews: [{ ...item }] }) });
    signInAs({ user_type: 'freelancer', first_name: 'Amara', last_name: 'Okafor' });
    renderApp(<FreelancerDashboard />);
    await waitFor(() => expect(sent('GET', '/interview')).toHaveLength(1));
    item.status = 'in_progress';
    await act(async () => live.receive('interview_updated', {}));
    fireEvent.click(screen.getByRole('button', { name: 'Interviews' }));
    expect(await screen.findByRole('button', { name: 'Join call' })).toBeInTheDocument();
  });
  it('asks a company before it cancels', async () => {
    const { api } = show('associate', {}, { 'PUT /interview/status': {} });
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel interview' }));
    await waitFor(() => expect(api.sent('PUT', '/interview/status')).toEqual([{ interview_id: 4, status: 'cancelled' }]));
  });
  it('takes feedback once, and needs an overall rating', async () => {
    const { api } = show('associate', { status: 'completed' }, { 'POST /interview/feedback': {} });
    fireEvent.click(await screen.findByRole('button', { name: 'Give feedback' }));
    fireEvent.change(screen.getByLabelText(/Would you hire/), { target: { value: 'hire' } });
    const form = screen.getByLabelText(/Would you hire/).form;
    fireEvent.submit(form);
    expect(await screen.findByRole('alert')).toHaveTextContent('overall rating');
    fireEvent.click(screen.getAllByRole('button', { name: '5 out of 5' }).at(-1));
    fireEvent.submit(form);
    await waitFor(() => expect(api.sent('POST', '/interview/feedback')[0]).toMatchObject({ interview_id: 4, overall_rating: 5, recommendation: 'hire' }));
  });
  it('does not ask for feedback that was already given', async () => {
    show('associate', { status: 'completed', feedback: [{ evaluator_type: 'associate', overall_rating: 5 }] });
    await screen.findByText('Completed', { selector: '.ui-badge' });
    expect(screen.queryByRole('button', { name: 'Give feedback' })).toBeNull();
  });
});
