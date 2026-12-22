import { Alert, Button, Field } from '../../components/ui';
import api from '../../lib/api';
import { useForm } from '../../lib/useForm';
import PasswordFields from './PasswordFields';
import { passwordProblem } from './password';

const ChangePasswordForm = ({ onChanged }) => {
  const form = useForm({ oldPassword: '', password: '', confirmPassword: '' }, async (values) => {
    const problem = passwordProblem(values);
    if (problem) throw new Error(problem);
    await api.post('/auth/change-password', { oldPassword: values.oldPassword, newPassword: values.password });
    form.reset();
    onChanged();
  });

  return (
    <form className="ui-form" onSubmit={form.submit}>
      <Field className="is-wide" label="Current password" type="password" autoComplete="current-password" required {...form.field('oldPassword')} />
      <PasswordFields form={form} />
      <div className="is-wide"><Alert>{form.error}</Alert></div>
      <div className="ui-form__actions"><Button type="submit" loading={form.isSaving}>Change password</Button></div>
    </form>
  );
};

export default ChangePasswordForm;
