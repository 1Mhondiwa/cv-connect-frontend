import { Link, useNavigate } from 'react-router-dom';
import AuthPage from '../components/layout/AuthPage';
import { Alert, Button, Field } from '../components/ui';
import PasswordFields from '../features/account/PasswordFields';
import { passwordProblem } from '../features/account/password';
import api from '../lib/api';
import { useForm } from '../lib/useForm';

const Register = () => {
  const navigate = useNavigate();
  const form = useForm({ first_name: '', last_name: '', email: '', phone: '', password: '', confirmPassword: '' }, async (values) => {
    const problem = passwordProblem(values);
    if (problem) throw new Error(problem);
    const { confirmPassword: _confirm, ...account } = values;
    await api.post('/auth/register', { ...account, email: account.email.trim(), phone: account.phone.replace(/[\s()-]/g, '') });
    navigate('/login', { state: { message: 'Your account is ready. Please sign in.' } });
  });

  return (
    <AuthPage title="Join as a freelancer" intro="It takes a minute. You add your CV next." footer={<>Already have an account? <Link to="/login">Sign in</Link></>}>
      <form className="ui-form" onSubmit={form.submit}>
        <Field label="First name" autoComplete="given-name" required {...form.field('first_name')} />
        <Field label="Last name" autoComplete="family-name" required {...form.field('last_name')} />
        <Field className="is-wide" label="Email" type="email" autoComplete="email" required {...form.field('email')} />
        <Field className="is-wide" label="Phone" type="tel" autoComplete="tel" placeholder="+27 82 123 4567" hint="Start with your country code" required {...form.field('phone')} />
        <PasswordFields form={form} label="Password" />
        <div className="is-wide"><Alert>{form.error}</Alert></div>
        <div className="ui-form__actions"><Button type="submit" loading={form.isSaving}>Create account</Button></div>
      </form>
    </AuthPage>
  );
};

export default Register;
