import { StatCard, StatGrid } from '../../components/ui';
import { useApi } from '../../lib/queries';
import RecentHires from './RecentHires';

// The first screen for admins and staff: what is waiting, and what happened
const Overview = ({ onSelect }) => {
  const stats = useApi('/admin/stats').data?.stats;
  const hiring = useApi('/hiring/stats').data?.stats;
  const requests = useApi('/admin/associate-requests', { params: { limit: 100 } }).data?.requests;
  const waiting = requests?.filter((request) => request.status === 'pending').length;
  return (
    <div className="ui-stack">
      <StatGrid>
        <StatCard icon="inbox" label="Applications" value={stats && (stats.associate_requests.pending || 0)} note="Waiting for review" onClick={() => onSelect('applications')} />
        <StatCard icon="list-check" label="Requests" value={waiting} note="Waiting for people" onClick={() => onSelect('requests')} />
        <StatCard icon="people" label="Freelancers" value={stats && (stats.users.freelancer || 0)} note={stats && `${stats.freelancer_availability.available || 0} available`} onClick={() => onSelect('freelancers')} />
        <StatCard icon="building" label="Companies" value={stats && (stats.users.associate || 0)} onClick={() => onSelect('companies')} />
        <StatCard icon="briefcase" label="Hires" value={hiring?.total_hires} note={hiring && `${hiring.active_projects} active now`} />
      </StatGrid>
      <RecentHires />
    </div>
  );
};

export default Overview;
