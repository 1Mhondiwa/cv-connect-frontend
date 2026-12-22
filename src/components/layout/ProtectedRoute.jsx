import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { FIRST_PASSWORD, homeOf, needsNewPassword } from '../../lib/roles';

// Lets one role in. Everybody else goes to sign in, or to their own dashboard.
// This is only for convenience: the API checks every request itself.
const ProtectedRoute = ({ role, children }) => {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (!user) return <Navigate to="/login" replace />;
  if (user.user_type !== role) return <Navigate to={homeOf(user)} replace />;
  if (needsNewPassword(user) && pathname !== FIRST_PASSWORD) return <Navigate to={FIRST_PASSWORD} replace />;
  return children;
};

export default ProtectedRoute;
