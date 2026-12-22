import { lazy, Suspense } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import useTab from '../components/layout/useTab';
import { Loading } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import ApplicationsPanel from '../features/admin/ApplicationsPanel';
import CompaniesPanel from '../features/admin/CompaniesPanel';
import FreelancersPanel from '../features/admin/FreelancersPanel';
import Overview from '../features/admin/Overview';
import SystemReport from '../features/admin/SystemReport';
import TalentRequestsPanel from '../features/admin/TalentRequestsPanel';
import { fullName } from '../lib/format';
import { ROLES } from '../lib/roles';

// The charts are the heaviest part of the app, so they load when they are opened.
const AnalyticsPanel = lazy(() => import('../features/admin/AnalyticsPanel'));

const WORK = {
  title: 'Work',
  items: [
    { id: 'overview', label: 'Overview', icon: 'grid', description: 'What needs your attention, and what happened lately.' },
    { id: 'requests', label: 'Requests', icon: 'list-check', description: 'Companies looking for a freelancer.' },
    { id: 'applications', label: 'Applications', icon: 'inbox', description: 'Companies that want to join.' },
  ],
};
const PEOPLE = {
  title: 'People',
  items: [
    { id: 'freelancers', label: 'Freelancers', icon: 'people' },
    { id: 'companies', label: 'Companies', icon: 'building' },
  ],
};
const REPORTS = {
  title: 'Reports',
  items: [
    { id: 'analytics', label: 'Analytics', icon: 'graph-up', description: 'How the platform is used over time.' },
    { id: 'system', label: 'System', icon: 'activity', description: 'Measured on the server when you open this page.' },
  ],
};

const SECTIONS = { ecs_employee: [WORK, PEOPLE], admin: [WORK, PEOPLE, REPORTS] };

// Shared by staff and administrators. Administrators also see the reports.
const StaffDashboard = () => {
  const { user } = useAuth();
  const sections = SECTIONS[user.user_type];
  const [tab, setTab] = useTab(sections);
  const role = ROLES[user.user_type].label;
  const panels = {
    overview: <Overview onSelect={setTab} />,
    requests: <TalentRequestsPanel />,
    applications: <ApplicationsPanel />,
    freelancers: <FreelancersPanel />,
    companies: <CompaniesPanel />,
    analytics: <Suspense fallback={<Loading />}><AnalyticsPanel /></Suspense>,
    system: <SystemReport />,
  };
  return (
    <DashboardLayout portal={role} sections={sections} active={tab} onSelect={setTab} user={{ name: fullName(user) || user.email.split('@')[0], role }}>
      {panels[tab]}
    </DashboardLayout>
  );
};

export default StaffDashboard;
