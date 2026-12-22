import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Card, Field, QueryView, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { refresh, useApi } from '../../lib/queries';
import { useForm } from '../../lib/useForm';
import ChangePasswordForm from './ChangePasswordForm';
import ProfilePicture from './ProfilePicture';

const CompanyForm = ({ profile }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const { industry, contact_person, phone, address, website } = profile;
  const form = useForm({ industry, contact_person, phone, address, website }, async (values) => {
    await api.put('/associate/profile', values);
    await refresh(client, '/associate/profile');
    notify('Your details were saved.');
  });
  return (
    <form className="ui-form" onSubmit={form.submit}>
      <Field label="Contact person" required {...form.field('contact_person')} />
      <Field label="Industry" required {...form.field('industry')} />
      <Field label="Phone" type="tel" {...form.field('phone')} />
      <Field label="Website" type="url" placeholder="https://" {...form.field('website')} />
      <Field className="is-wide" label="Address" {...form.field('address')} />
      <div className="is-wide"><Alert>{form.error}</Alert></div>
      <div className="ui-form__actions"><Button type="submit" loading={form.isSaving}>Save</Button></div>
    </form>
  );
};

const CompanyAccount = () => {
  const { notify } = useNotify();
  return (
    <div className="ui-columns">
      <Card title="Company details">
        <QueryView query={useApi('/associate/profile')} select={(data) => data.profile}>
          {(profile) => (
            <div className="ui-stack">
              <ProfilePicture role="associate" name={profile.company_name || profile.contact_person} src={profile.profile_picture_url} />
              <CompanyForm profile={profile} />
            </div>
          )}
        </QueryView>
      </Card>
      <Card title="Password"><ChangePasswordForm onChanged={() => notify('Your password was changed.')} /></Card>
    </div>
  );
};

export default CompanyAccount;
