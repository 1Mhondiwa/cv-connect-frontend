import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button } from '../../components/ui';
import { useAuth } from '../../contexts/AuthContext';
import { errorMessage } from '../../lib/format';
import { homeOf } from '../../lib/roles';

const DEMOS = [['associate', 'building', 'Try it as a company'], ['freelancer', 'person', 'Try it as a freelancer']];

const DemoButtons = () => {
  const navigate = useNavigate();
  const { loginAsDemo } = useAuth();
  const [opening, setOpening] = useState(null);
  const [error, setError] = useState('');

  const open = async (role) => {
    setOpening(role);
    setError('');
    try {
      navigate(homeOf(await loginAsDemo(role)));
    } catch (failure) {
      setError(errorMessage(failure, 'The demo could not be opened. Please try again.'));
      setOpening(null);
    }
  };

  return (
    <div className="ui-stack">
      <div className="ui-item__actions">
        {DEMOS.map(([role, icon, label]) => (
          <Button key={role} variant="outline" icon={icon} loading={opening === role} disabled={opening !== null} onClick={() => open(role)}>{label}</Button>
        ))}
      </div>
      <Alert>{error}</Alert>
    </div>
  );
};

export default DemoButtons;
