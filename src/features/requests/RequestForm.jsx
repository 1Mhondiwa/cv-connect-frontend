import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Card, Field, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { splitList } from '../../lib/format';
import { refresh, useApi } from '../../lib/queries';
import { useForm } from '../../lib/useForm';

const BUDGETS = ['Under R15,000', 'R15,000 - R75,000', 'R75,000 - R150,000', 'R150,000 - R375,000', 'R375,000+'];
const URGENCY = [['low', 'Flexible'], ['normal', 'Normal'], ['high', 'Soon'], ['urgent', 'As soon as possible']];

const RequestForm = ({ onSent }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const skills = useApi('/search/skills');
  const form = useForm(
    { title: '', description: '', skills: '', min_experience: '', preferred_location: '', budget_range: '', urgency_level: 'normal' },
    async ({ skills: list, ...values }) => {
      await api.post('/associate/freelancer-request', { ...values, min_experience: Number(values.min_experience) || 0, required_skills: splitList(list) });
      await refresh(client, '/associate/freelancer-requests', '/associate/activity');
      notify('Your request was sent. We will recommend people for it.');
      onSent();
    }
  );

  return (
    <Card title="Tell us who you need" subtitle="Our team reads every request and recommends freelancers for it.">
      <form className="ui-form" onSubmit={form.submit}>
        <Field className="is-wide" label="Title" placeholder="For example: Rebuild our online shop" required {...form.field('title')} />
        <Field className="is-wide" label="What needs to be done" rows={4} required {...form.field('description')} />
        <Field className="is-wide" label="Skills" placeholder="React, Node.js" hint="Separate skills with commas" required suggestions={skills.data?.skills.map((skill) => skill.name)} {...form.field('skills')} />
        <Field label="Years of experience" type="number" min="0" max="50" {...form.field('min_experience')} />
        <Field label="Location" placeholder="Remote" {...form.field('preferred_location')} />
        <Field label="Budget" options={[['', 'Not decided'], ...BUDGETS]} {...form.field('budget_range')} />
        <Field label="When" options={URGENCY} {...form.field('urgency_level')} />
        <div className="is-wide"><Alert>{form.error}</Alert></div>
        <div className="ui-form__actions"><Button type="submit" icon="send" loading={form.isSaving}>Send request</Button></div>
      </form>
    </Card>
  );
};

export default RequestForm;
