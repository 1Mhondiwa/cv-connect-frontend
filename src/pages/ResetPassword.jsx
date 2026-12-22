import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthPage from '../components/layout/AuthPage';
import { Alert, Button } from '../components/ui';
import PasswordFields from '../features/account/PasswordFields';
import { passwordProblem } from '../features/account/password';
import api from '../lib/api';
import { useForm } from '../lib/useForm';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const token = params.get('token');
  const form = useForm({ password: '', confirmPassword: '' }, async (values) => {
    const problem = passwordProblem(values);
    if (problem) throw new Error(problem);
    await api.post('/auth/reset-password', { token, password: values.password });
    navigate('/login', { state: { message: 'Your password was changed. Please sign in.' } });
  });
  return (
    <AuthPage title="Choose a new password" footer={<Link to="/forgot-password">Send me a new link</Link>}>
      {token ? (
        <form className="ui-form" onSubmit={form.submit}>
          <PasswordFields form={form} />
          <div className="is-wide"><Alert>{form.error}</Alert></div>
          <div className="ui-form__actions"><Button type="submit" loading={form.isSaving}>Change password</Button></div>
        </form>
      ) : <Alert>This link is not complete. Please open it from the email again.</Alert>}
    </AuthPage>
  );
};

export default ResetPassword;
