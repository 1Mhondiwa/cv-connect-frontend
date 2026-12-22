import { useNavigate } from 'react-router-dom';
import AuthPage from '../components/layout/AuthPage';
import { Alert, Button, Field } from '../components/ui';
import PasswordFields from '../features/account/PasswordFields';
import { passwordProblem } from '../features/account/password';
import api from '../lib/api';
import { useForm } from '../lib/useForm';

const KINDS = {
  admin: { title: 'Create an administrator', path: '/auth/create-admin', fields: [] },
  staff: {
    title: 'Create a staff account',
    path: '/auth/create-ecs-employee',
    fields: [['first_name', 'First name'], ['last_name', 'Last name'], ['phone', 'Phone'], ['department', 'Department'], ['position', 'Position']],
  },
};

// Used once, when the system is set up. The API only accepts it with the
// secret key from its own settings.
const CreateStaffAccount = ({ kind }) => {
  const navigate = useNavigate();
  const { title, path, fields } = KINDS[kind];
  const form = useForm({ email: '', password: '', confirmPassword: '', secretKey: '' }, async ({ confirmPassword, ...values }) => {
    const problem = passwordProblem({ ...values, confirmPassword });
    if (problem) throw new Error(problem);
    await api.post(path, values);
    navigate('/login', { state: { message: 'The account was created. Please sign in.' } });
  });
  return (
    <AuthPage title={title} intro="You need the secret key from the server’s settings.">
      <form className="ui-form" onSubmit={form.submit}>
        {fields.map(([name, label]) => <Field key={name} label={label} required {...form.field(name)} />)}
        <Field className="is-wide" label="Email" type="email" required {...form.field('email')} />
        <PasswordFields form={form} label="Password" />
        <Field className="is-wide" label="Secret key" type="password" autoComplete="off" required {...form.field('secretKey')} />
        <div className="is-wide"><Alert>{form.error}</Alert></div>
        <div className="ui-form__actions"><Button type="submit" loading={form.isSaving}>Create account</Button></div>
      </form>
    </AuthPage>
  );
};

export default CreateStaffAccount;
