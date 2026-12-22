import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthPage from '../components/layout/AuthPage';
import { Alert, Button, Field } from '../components/ui';
import api from '../lib/api';
import { useForm } from '../lib/useForm';

const CompanyApplication = () => {
  const [isSent, setIsSent] = useState(false);
  const form = useForm(
    { company_name: '', email: '', industry: '', contact_person: '', phone: '', website: '', address: '', request_reason: '' },
    async (values) => {
      await api.post('/associate-request/submit', values);
      setIsSent(true);
    }
  );

  if (isSent) {
    return (
      <AuthPage title="Your application was sent" intro="We read every application and reply by email." footer={<Link to="/">Back to the home page</Link>} />
    );
  }
  return (
    <AuthPage title="Join as a company" size="md" intro="Tell us who you are. Once we approve your company you can ask for freelancers.">
      <form className="ui-form" onSubmit={form.submit}>
        <Field label="Company" autoComplete="organization" required {...form.field('company_name')} />
        <Field label="Industry" required {...form.field('industry')} />
        <Field label="Contact person" autoComplete="name" required {...form.field('contact_person')} />
        <Field label="Email" type="email" autoComplete="email" required {...form.field('email')} />
        <Field label="Phone" type="tel" autoComplete="tel" required {...form.field('phone')} />
        <Field label="Website" type="url" placeholder="https://" {...form.field('website')} />
        <Field className="is-wide" label="Address" autoComplete="street-address" {...form.field('address')} />
        <Field className="is-wide" label="Who are you looking for?" rows={4} {...form.field('request_reason')} />
        <div className="is-wide"><Alert>{form.error}</Alert></div>
        <div className="ui-form__actions"><Button type="submit" icon="send" loading={form.isSaving}>Send application</Button></div>
      </form>
    </AuthPage>
  );
};

export default CompanyApplication;
