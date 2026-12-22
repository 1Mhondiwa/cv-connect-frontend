import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthPage from '../components/layout/AuthPage';
import { Alert, Button, Field } from '../components/ui';
import api from '../lib/api';
import { useForm } from '../lib/useForm';

const ForgotPassword = () => {
  const [isSent, setIsSent] = useState(false);
  const form = useForm({ email: '' }, async ({ email }) => {
    await api.post('/auth/request-reset', { email: email.trim() });
    setIsSent(true);
  });
  return (
    <AuthPage title="Forgot your password?" intro="We email you a link to choose a new one." footer={<Link to="/login">Back to sign in</Link>}>
      {isSent ? <Alert tone="good">If that address has an account, a link is on its way. It works for one hour.</Alert> : (
        <form className="ui-form" onSubmit={form.submit}>
          <Field className="is-wide" label="Email" type="email" autoComplete="email" required {...form.field('email')} />
          <div className="is-wide"><Alert>{form.error}</Alert></div>
          <div className="ui-form__actions"><Button type="submit" loading={form.isSaving}>Send the link</Button></div>
        </form>
      )}
    </AuthPage>
  );
};

export default ForgotPassword;
