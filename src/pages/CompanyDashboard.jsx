import DashboardLayout from '../components/layout/DashboardLayout';
import useTab from '../components/layout/useTab';
import { useAuth } from '../contexts/AuthContext';
import CompanyAccount from '../features/account/CompanyAccount';
import CompanyOverview from '../features/account/CompanyOverview';
import HiredPanel from '../features/hiring/HiredPanel';
import InterviewsPanel from '../features/interviews/InterviewsPanel';
import { useLiveInterviews } from '../features/interviews/useLiveInterviews';
import MessagesPanel from '../features/messages/MessagesPanel';
import { useMessages } from '../features/messages/useMessages';
import MyRequests from '../features/requests/MyRequests';
import RequestForm from '../features/requests/RequestForm';
import { useApi } from '../lib/queries';
import { ROLES } from '../lib/roles';

const SECTIONS = [
  {
    title: 'Hiring',
    items: [
      { id: 'overview', label: 'Overview', icon: 'grid' },
      { id: 'requests', label: 'Requests', icon: 'list-check', description: 'Who you asked for, and who we recommend.' },
      { id: 'new-request', label: 'New request', icon: 'plus-square' },
      { id: 'interviews', label: 'Interviews', icon: 'camera-video', description: 'Start a video call when it is time.' },
      { id: 'hired', label: 'Hired', icon: 'briefcase', description: 'Contracts are private to you and the freelancer.' },
    ],
  },
  { title: 'You', items: [{ id: 'messages', label: 'Messages', icon: 'chat-dots' }, { id: 'account', label: 'Account', icon: 'gear' }] },
];

const CompanyDashboard = () => {
  const { user } = useAuth();
  const [tab, setTab] = useTab(SECTIONS);
  const chat = useMessages({ userId: user.user_id, isOpen: tab === 'messages' });
  useLiveInterviews();
  const profile = useApi('/associate/profile').data?.profile;

  const openConversation = (id) => {
    chat.open(id);
    setTab('messages');
  };
  const panels = {
    overview: <CompanyOverview unread={chat.unread} onSelect={setTab} />,
    requests: <MyRequests onCreate={() => setTab('new-request')} onOpenConversation={openConversation} />,
    'new-request': <RequestForm onSent={() => setTab('requests')} />,
    interviews: <InterviewsPanel userType={user.user_type} />,
    hired: <HiredPanel />,
    messages: <MessagesPanel chat={chat} userId={user.user_id} />,
    account: <CompanyAccount />,
  };
  return (
    <DashboardLayout
      portal={ROLES.associate.label} sections={SECTIONS} badges={{ messages: chat.unread }} active={tab} onSelect={setTab}
      user={{ name: (profile || user).contact_person, role: (profile || user).company_name || ROLES.associate.label, picture: (profile || user).profile_picture_url }}
    >
      {panels[tab]}
    </DashboardLayout>
  );
};

export default CompanyDashboard;
