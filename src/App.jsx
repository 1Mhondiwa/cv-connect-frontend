import { lazy, Suspense, useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ProtectedRoute from './components/layout/ProtectedRoute';
import PublicLayout from './components/layout/PublicLayout';
import ScrollToTop from './components/layout/ScrollToTop';
import ServerStatus from './components/layout/ServerStatus';
import { Loading, NotifyProvider } from './components/ui';
import { AuthProvider } from './contexts/AuthContext';
import { queryClient } from './lib/queries';
import { FIRST_PASSWORD, ROLES } from './lib/roles';
import { countVisit } from './lib/visits';
import CompanyApplication from './pages/CompanyApplication';
import Contact from './pages/Contact';
import CreateStaffAccount from './pages/CreateStaffAccount';
import FirstPassword from './pages/FirstPassword';
import ForgotPassword from './pages/ForgotPassword';
import Home from './pages/Home';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Register from './pages/Register';
import ResetPassword from './pages/ResetPassword';

// Visitors who never sign in do not download the dashboards.
const CompanyDashboard = lazy(() => import('./pages/CompanyDashboard'));
const FreelancerDashboard = lazy(() => import('./pages/FreelancerDashboard'));
const StaffDashboard = lazy(() => import('./pages/StaffDashboard'));

const DASHBOARDS = { associate: CompanyDashboard, freelancer: FreelancerDashboard, ecs_employee: StaffDashboard, admin: StaffDashboard };

// Addresses the first version of the site used
const MOVED = {
  '/about': '/', '/whyus': '/', '/services': '/', '/associate-request': '/company/apply',
  '/associate/dashboard': ROLES.associate.home, '/freelancer-dashboard': ROLES.freelancer.home, '/ecs-employee-dashboard': ROLES.ecs_employee.home,
};

const VisitCounter = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    countVisit(pathname);
  }, [pathname]);
  return null;
};

const AppRoutes = () => (
  <Suspense fallback={<Loading />}>
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/company/apply" element={<CompanyApplication />} />
        <Route path={FIRST_PASSWORD} element={<ProtectedRoute role="associate"><FirstPassword /></ProtectedRoute>} />
        <Route path="/admin/create" element={<CreateStaffAccount kind="admin" />} />
        <Route path="/staff/create" element={<CreateStaffAccount kind="staff" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      {Object.keys(DASHBOARDS).map((role) => {
        const Dashboard = DASHBOARDS[role];
        return <Route key={role} path={ROLES[role].home} element={<ProtectedRoute role={role}><Dashboard /></ProtectedRoute>} />;
      })}
      {Object.entries(MOVED).map(([from, to]) => <Route key={from} path={from} element={<Navigate to={to} replace />} />)}
    </Routes>
  </Suspense>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <NotifyProvider>
        <BrowserRouter>
          <ScrollToTop />
          <VisitCounter />
          <ServerStatus />
          <AppRoutes />
        </BrowserRouter>
      </NotifyProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
