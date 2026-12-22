import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Avatar, Button, Card, EmptyState, Field, QueryView, StatusBadge, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { errorMessage, formatDateTime, humanize } from '../../lib/format';
import { refresh, useApi } from '../../lib/queries';
import { onLive } from '../../lib/realtime';
import VideoCall from '../calls/VideoCall';
import FeedbackModal from './FeedbackModal';
import InterviewDetails from './InterviewDetails';

const INTERVIEWS = '/interview';
const FILTERS = [['', 'All interviews'], ...['scheduled', 'accepted', 'in_progress', 'completed', 'cancelled'].map((status) => [status, humanize(status)])];

const isWaiting = ({ status }) => status === 'scheduled' || status === 'accepted';

const otherPersonIn = (interview, userType) =>
  userType === 'associate'
    ? `${interview.freelancer_first_name} ${interview.freelancer_last_name}`
    : interview.associate_company || interview.associate_contact || 'Company';

const InterviewsPanel = ({ userType }) => {
  const client = useQueryClient();
  const { notify, confirm } = useNotify();
  const [filter, setFilter] = useState('');
  const [busyId, setBusyId] = useState(null);
  // What is open on top of the list: { view: 'details' | 'feedback' | 'call', interview }
  const [opened, setOpened] = useState(null);
  const interviews = useApi(INTERVIEWS);
  const isCompany = userType === 'associate';

  useEffect(() => {
    const reload = () => refresh(client, INTERVIEWS);
    return onLive({ interview_updated: reload, connect: reload });
  }, [client]);

  const change = async (interview, request) => {
    setBusyId(interview.interview_id);
    try {
      await request();
      await refresh(client, INTERVIEWS);
      return true;
    } catch (error) {
      notify(errorMessage(error), 'bad');
      return false;
    } finally {
      setBusyId(null);
    }
  };
  const setStatus = (interview, status) =>
    change(interview, () => api.put(`${INTERVIEWS}/status`, { interview_id: interview.interview_id, status }));
  const respond = (interview, response) =>
    change(interview, () => api.post(`${INTERVIEWS}/respond`, { interview_id: interview.interview_id, response }));

  const start = async (interview) => {
    if (!(await setStatus(interview, 'in_progress'))) return;
    setOpened(interview.interview_type === 'video' ? { view: 'call', interview } : null);
  };
  const finish = async (interview) => {
    setOpened(null);
    await setStatus(interview, 'completed');
  };
  const cancel = async (interview) => {
    const agreed = await confirm({
      title: isCompany ? 'Cancel this interview?' : 'Decline this interview?',
      message: `${otherPersonIn(interview, userType)} will be told.`,
      action: isCompany ? 'Cancel interview' : 'Decline',
      danger: true,
    });
    if (!agreed) return;
    setOpened(null);
    await (isCompany ? setStatus(interview, 'cancelled') : respond(interview, 'declined'));
  };

  const actionsFor = (interview) => {
    const isBusy = busyId === interview.interview_id;
    const isLive = interview.status === 'in_progress';
    const isVideo = interview.interview_type === 'video';
    const canReview = interview.status === 'completed' && !interview.feedback?.some((item) => item.evaluator_type === userType);
    return (
      <>
        {isLive && isVideo && <Button size="sm" icon="camera-video" onClick={() => setOpened({ view: 'call', interview })}>Join call</Button>}
        {isCompany && isWaiting(interview) && <Button size="sm" icon={isVideo ? 'camera-video' : 'play'} loading={isBusy} onClick={() => start(interview)}>Start interview</Button>}
        {isCompany && isLive && <Button size="sm" variant="outline" loading={isBusy} onClick={() => finish(interview)}>Finish</Button>}
        {!isCompany && interview.status === 'scheduled' && <Button size="sm" icon="check-lg" loading={isBusy} onClick={() => respond(interview, 'accepted')}>Accept</Button>}
        {canReview && <Button size="sm" icon="star" onClick={() => setOpened({ view: 'feedback', interview })}>Give feedback</Button>}
        {isWaiting(interview) && <Button size="sm" variant="quiet" onClick={() => cancel(interview)}>{isCompany ? 'Cancel' : 'Decline'}</Button>}
      </>
    );
  };

  // The newest answer from the server, so an open window never shows old details
  const current = opened && (interviews.data?.interviews.find((item) => item.interview_id === opened.interview.interview_id) || opened.interview);

  return (
    <Card
      actions={<Field label="Show" options={FILTERS} value={filter} onChange={(event) => setFilter(event.target.value)} />}
    >
      <QueryView
        query={interviews}
        select={(data) => data.interviews.filter((item) => !filter || item.status === filter)}
        empty={<EmptyState icon="calendar-x" title="No interviews here">{isCompany ? 'Invite a recommended freelancer from one of your requests.' : 'Invitations from companies appear here.'}</EmptyState>}
      >
        {(items) => (
          <div className="ui-grid">
            {items.map((interview) => (
              <article key={interview.interview_id} className="ui-item">
                <div className="ui-item__top">
                  <div className="ui-person">
                    <Avatar name={otherPersonIn(interview, userType)} src={isCompany ? interview.freelancer_photo : undefined} />
                    <div><h3>{otherPersonIn(interview, userType)}</h3><p>{interview.request_title}</p></div>
                  </div>
                  <StatusBadge status={interview.status} />
                </div>
                <p className="ui-item__meta">
                  <span>{formatDateTime(interview.scheduled_date)}</span>
                  <span>{interview.duration_minutes} min</span>
                  <span>{humanize(interview.interview_type)}</span>
                </p>
                <div className="ui-item__actions">
                  {actionsFor(interview)}
                  <Button size="sm" variant="outline" onClick={() => setOpened({ view: 'details', interview })}>Details</Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </QueryView>

      {opened?.view === 'details' && <InterviewDetails interview={current} actions={actionsFor(current)} onClose={() => setOpened(null)} />}
      {opened?.view === 'feedback' && <FeedbackModal interview={current} userType={userType} onClose={() => setOpened(null)} />}
      {opened?.view === 'call' && <VideoCall interview={opened.interview} userType={userType} onClose={() => setOpened(null)} onEnd={finish} />}
    </Card>
  );
};

export default InterviewsPanel;
