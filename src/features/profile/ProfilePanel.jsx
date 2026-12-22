import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Card, Field, QueryView, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { errorMessage, fullName } from '../../lib/format';
import { refresh, useApi } from '../../lib/queries';
import { onLive } from '../../lib/realtime';
import { useForm } from '../../lib/useForm';
import ChangePasswordForm from '../account/ChangePasswordForm';
import ProfilePicture from '../account/ProfilePicture';
import CvUpload from './CvUpload';
import EntryList from './EntryList';
import { profileCompletion } from './completion';
import { EDUCATION, SKILL, WORK } from './entryKinds';

const PROFILE = '/freelancer/profile';
const AVAILABILITY = [['available', 'Available for work'], ['busy', 'Busy, open to offers'], ['unavailable', 'Not available']];
const EDITABLE = ['first_name', 'last_name', 'headline', 'current_status', 'phone', 'address', 'years_experience', 'hourly_rate', 'linkedin_url', 'github_url', 'summary'];

const PersonalForm = ({ profile }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const form = useForm(Object.fromEntries(EDITABLE.map((name) => [name, profile[name]])), async (values) => {
    await api.put(PROFILE, values);
    await refresh(client, PROFILE);
    notify('Your profile was saved.');
  });
  return (
    <form className="ui-form" onSubmit={form.submit}>
      <Field label="First name" required {...form.field('first_name')} />
      <Field label="Last name" required {...form.field('last_name')} />
      <Field className="is-wide" label="Headline" placeholder="Senior Full-Stack Developer" {...form.field('headline')} />
      <Field label="Phone" type="tel" {...form.field('phone')} />
      <Field label="Location" {...form.field('address')} />
      <Field label="Years of experience" type="number" min="0" max="60" {...form.field('years_experience')} />
      <Field label="Hourly rate (ZAR)" type="number" min="0" step="0.01" {...form.field('hourly_rate')} />
      <Field label="LinkedIn" type="url" placeholder="https://" {...form.field('linkedin_url')} />
      <Field label="GitHub" type="url" placeholder="https://" {...form.field('github_url')} />
      <Field className="is-wide" label="Summary" rows={5} {...form.field('summary')} />
      <div className="is-wide"><Alert>{form.error}</Alert></div>
      <div className="ui-form__actions"><Button type="submit" loading={form.isSaving}>Save profile</Button></div>
    </form>
  );
};

const AvailabilityField = ({ value }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const change = async (event) => {
    try {
      await api.put('/freelancer/availability', { availability_status: event.target.value });
      await refresh(client, PROFILE);
      notify('Your availability was updated.');
    } catch (error) {
      notify(errorMessage(error), 'bad');
    }
  };
  return <Field label="Availability" options={AVAILABILITY} value={value} onChange={change} />;
};

const Completion = ({ profile }) => {
  const { percent, missing } = profileCompletion(profile);
  return (
    <Card title={percent === 100 ? 'Your profile is complete' : `Your profile is ${percent}% complete`} subtitle={missing.length > 0 ? `Add ${missing[0]} next.` : 'Companies see everything they need.'}>
      <div className="ui-meter" role="img" aria-label={`${percent}% complete`}><span style={{ width: `${percent}%` }} /></div>
    </Card>
  );
};

// Everything a freelancer shows to companies, in one place
const ProfilePanel = () => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const profile = useApi(PROFILE);

  useEffect(() => onLive({ availability_updated: () => refresh(client, PROFILE) }), [client]);

  return (
    <QueryView query={profile} select={(data) => data.profile}>
      {(person) => (
        <div className="ui-stack">
          <Completion profile={person} />
          <div className="ui-columns">
            <Card title="About you">
              <div className="ui-stack">
                <ProfilePicture role="freelancer" name={fullName(person)} src={person.profile_picture_url} />
                <AvailabilityField value={person.availability_status} />
                <PersonalForm key={person.updated_at} profile={person} />
              </div>
            </Card>
            <div className="ui-stack">
              <CvUpload profile={person} />
              <EntryList kind={SKILL} entries={person.skills || []} />
            </div>
          </div>
          <div className="ui-columns">
            <EntryList kind={WORK} entries={person.cv?.parsed_data?.work_experience || []} />
            <EntryList kind={EDUCATION} entries={person.cv?.parsed_data?.education || []} />
          </div>
          <Card title="Password"><ChangePasswordForm onChanged={() => notify('Your password was changed.')} /></Card>
        </div>
      )}
    </QueryView>
  );
};

export default ProfilePanel;
