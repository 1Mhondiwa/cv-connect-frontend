import { useState } from 'react';
import { errorMessage } from './format';

// State for a form: values, the submit in progress, and what went wrong.
export const useForm = (initial, onSubmit) => {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const set = (name, value) => setValues((current) => ({ ...current, [name]: value }));

  // Everything an input needs, by name
  const field = (name) => ({ name, value: values[name] ?? '', onChange: (event) => set(name, event.target.value) });

  const submit = async (event) => {
    event.preventDefault();
    if (isSaving) return;
    setError('');
    setIsSaving(true);
    try {
      await onSubmit(values);
    } catch (failure) {
      // An answer from the API, a failed connection, or a rule the form checked itself
      setError(failure.isAxiosError ? errorMessage(failure) : failure.message);
    } finally {
      setIsSaving(false);
    }
  };

  return { values, set, field, submit, error, isSaving, reset: () => setValues(initial) };
};
