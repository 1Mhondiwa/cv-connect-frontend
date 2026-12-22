import { useState } from 'react';
import { Field } from '../../components/ui';
import { PASSWORD_RULES } from './password';

// A new password, typed twice, with its rules. `form` is the value of useForm
// and holds `password` and `confirmPassword`.
const PasswordFields = ({ form, label = 'New password' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const { password = '', confirmPassword = '' } = form.values;
  const type = isVisible ? 'text' : 'password';
  return (
    <>
      <Field className="is-wide" label={label} type={type} autoComplete="new-password" required {...form.field('password')} />
      <ul className="is-wide ui-checks" aria-label="Password rules">
        {PASSWORD_RULES.map(([rule, passes]) => (
          <li key={rule} className={passes(password) ? 'is-met' : ''}>
            <i className={`bi ${passes(password) ? 'bi-check-circle-fill' : 'bi-circle'}`} aria-hidden="true" />{rule}
          </li>
        ))}
      </ul>
      <Field
        className="is-wide" label="Type it again" type={type} autoComplete="new-password" required
        error={confirmPassword && confirmPassword !== password ? 'The passwords are different.' : ''}
        {...form.field('confirmPassword')}
      />
      <label className="is-wide ui-check"><input type="checkbox" checked={isVisible} onChange={(event) => setIsVisible(event.target.checked)} /> Show password</label>
    </>
  );
};

export default PasswordFields;
