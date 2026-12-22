import { useNavigate } from 'react-router-dom';
import AuthPage from '../components/layout/AuthPage';
import { useAuth } from '../contexts/AuthContext';
import ChangePasswordForm from '../features/account/ChangePasswordForm';
import { ROLES } from '../lib/roles';

// A company replaces the temporary password it was given before it can start.
const FirstPassword = () => {
  const navigate = useNavigate();
  const { updateUser } = useAuth();
  const finish = () => {
    updateUser({ has_changed_temp_password: true });
    navigate(ROLES.associate.home, { replace: true });
  };
  return (
    <AuthPage title="Choose your own password" intro="Your current password is the temporary one we sent you.">
      <ChangePasswordForm onChanged={finish} />
    </AuthPage>
  );
};

export default FirstPassword;
