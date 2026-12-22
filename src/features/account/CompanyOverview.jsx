import { StatCard, StatGrid } from '../../components/ui';
import { useApi } from '../../lib/queries';
import ActivityList from './ActivityList';

const isOpen = ({ status }) => ['scheduled', 'accepted', 'in_progress'].includes(status);

const CompanyOverview = ({ unread, onSelect }) => {
  const requests = useApi('/associate/freelancer-requests').data?.requests;
  const interviews = useApi('/interview').data?.interviews;
  const hired = useApi('/associate/hired-freelancers').data?.hired_freelancers;
  return (
    <div className="ui-stack">
      <StatGrid>
        <StatCard icon="list-check" label="Requests" value={requests?.length} note={requests && `${requests.filter((request) => Number(request.recommendation_count) > 0).length} with people to see`} onClick={() => onSelect('requests')} />
        <StatCard icon="camera-video" label="Interviews" value={interviews?.filter(isOpen).length} note="Still to come" onClick={() => onSelect('interviews')} />
        <StatCard icon="briefcase" label="Hired" value={hired?.length} note={hired && `${hired.filter((hire) => hire.status === 'active').length} active now`} onClick={() => onSelect('hired')} />
        <StatCard icon="chat-dots" label="Messages" value={unread} note="Unread" onClick={() => onSelect('messages')} />
      </StatGrid>
      <ActivityList role="associate" />
    </div>
  );
};

export default CompanyOverview;
