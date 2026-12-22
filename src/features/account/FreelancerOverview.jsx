import { Button, Card, StatCard, StatGrid } from '../../components/ui';
import { humanize } from '../../lib/format';
import { useApi } from '../../lib/queries';
import { profileCompletion } from '../profile/completion';
import ActivityList from './ActivityList';

const isOpen = ({ status }) => ['scheduled', 'accepted', 'in_progress'].includes(status);

const FreelancerOverview = ({ unread, onSelect }) => {
  const profile = useApi('/freelancer/profile').data?.profile;
  const interviews = useApi('/interview').data?.interviews;
  const contracts = useApi('/freelancer/hiring/history').data?.hiring_history;
  const unsigned = contracts?.filter((contract) => contract.status === 'active' && !contract.signed_contract_pdf_path).length;
  return (
    <div className="ui-stack">
      {profile && !profile.cv && (
        <Card title="Start with your CV" subtitle="Upload it, or make one from your profile.">
          <Button icon="cloud-arrow-up" onClick={() => onSelect('profile')}>Add my CV</Button>
        </Card>
      )}
      <StatGrid>
        <StatCard icon="person-check" label="Profile" value={profile && `${profileCompletion(profile).percent}%`} note={profile && humanize(profile.availability_status)} onClick={() => onSelect('profile')} />
        <StatCard icon="camera-video" label="Interviews" value={interviews?.filter(isOpen).length} note="Still to come" onClick={() => onSelect('interviews')} />
        <StatCard icon="file-earmark-text" label="Contracts" value={contracts?.length} note={contracts && (unsigned > 0 ? `${unsigned} to sign` : 'Nothing to sign')} onClick={() => onSelect('contracts')} />
        <StatCard icon="chat-dots" label="Messages" value={unread} note="Unread" onClick={() => onSelect('messages')} />
      </StatGrid>
      <ActivityList role="freelancer" />
    </div>
  );
};

export default FreelancerOverview;
