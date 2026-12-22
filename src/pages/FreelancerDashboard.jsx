import DashboardLayout from '../components/layout/DashboardLayout';
import useTab from '../components/layout/useTab';
import { useAuth } from '../contexts/AuthContext';
import FreelancerOverview from '../features/account/FreelancerOverview';
import MyContracts from '../features/hiring/MyContracts';
import InterviewsPanel from '../features/interviews/InterviewsPanel';
import MyFeedback from '../features/interviews/MyFeedback';
import { useLiveInterviews } from '../features/interviews/useLiveInterviews';
import MessagesPanel from '../features/messages/MessagesPanel';
import { useMessages } from '../features/messages/useMessages';
import ProfilePanel from '../features/profile/ProfilePanel';
import { fullName } from '../lib/format';
import { useApi } from '../lib/queries';
import { ROLES } from '../lib/roles';

const SECTIONS = [
  {
    title: 'Work',
    items: [
      { id: 'overview', label: 'Overview', icon: 'grid' },
      { id: 'interviews', label: 'Interviews', icon: 'camera-video', description: 'You can join as soon as the company starts the call.' },
      { id: 'feedback', label: 'Feedback', icon: 'star', description: 'What companies said after your interviews.' },
      { id: 'contracts', label: 'Contracts', icon: 'file-earmark-text', description: 'Read the contract, sign it, and upload the signed copy.' },
    ],
  },
  { title: 'You', items: [{ id: 'messages', label: 'Messages', icon: 'chat-dots' }, { id: 'profile', label: 'Profile', icon: 'person' }] },
];

const FreelancerDashboard = () => {
  const { user } = useAuth();
  const [tab, setTab] = useTab(SECTIONS);
  const chat = useMessages({ userId: user.user_id, isOpen: tab === 'messages' });
  useLiveInterviews();
  const profile = useApi('/freelancer/profile').data?.profile;
  const panels = {
    overview: <FreelancerOverview unread={chat.unread} onSelect={setTab} />,
    interviews: <InterviewsPanel userType={user.user_type} />,
    feedback: <MyFeedback />,
    contracts: <MyContracts />,
    messages: <MessagesPanel chat={chat} userId={user.user_id} />,
    profile: <ProfilePanel />,
  };
  return (
    <DashboardLayout
      portal={ROLES.freelancer.label} sections={SECTIONS} badges={{ messages: chat.unread }} active={tab} onSelect={setTab}
      user={{ name: fullName(profile || user), role: profile?.headline || ROLES.freelancer.label, picture: (profile || user).profile_picture_url }}
    >
      {panels[tab]}
    </DashboardLayout>
  );
};

export default FreelancerDashboard;
