import { Link, Navigate, useLocation } from 'react-router-dom';
import AuthPage from '../components/layout/AuthPage';
import { Alert, Button, Field } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';
import DemoButtons from '../features/account/DemoButtons';
import { homeOf } from '../lib/roles';
import { useForm } from '../lib/useForm';

const Login = () => {
  const { state } = useLocation();
  const { user, login } = useAuth();
  const form = useForm({ email: '', password: '' }, ({ email, password }) => login(email.trim(), password));

  if (user) return <Navigate to={homeOf(user)} replace />;
  return (
    <AuthPage title="Sign in" intro="Welcome back." footer={<>New here? <Link to="/register">Create an account</Link></>}>
      <Alert tone="good">{state?.message}</Alert>
      <form className="ui-form" onSubmit={form.submit}>
        <Field className="is-wide" label="Email" type="email" autoComplete="username" required {...form.field('email')} />
        <Field className="is-wide" label="Password" type="password" autoComplete="current-password" required {...form.field('password')} />
        <div className="is-wide"><Alert>{form.error}</Alert></div>
        <div className="ui-form__actions">
          <Link className="me-auto align-self-center" to="/forgot-password">Forgot your password?</Link>
          <Button type="submit" loading={form.isSaving}>Sign in</Button>
        </div>
      </form>
      <div className="site-demo">
        <p className="ui-item__text">Or look around with invented data:</p>
        <DemoButtons />
      </div>
    </AuthPage>
  );
};

export default Login;
