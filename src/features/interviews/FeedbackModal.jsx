import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Details, Field, Modal, RatingField, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { formatDateTime, humanize } from '../../lib/format';
import { refresh } from '../../lib/queries';
import { useForm } from '../../lib/useForm';

const RATINGS = [
  ['technical_skills_rating', 'Technical skills'],
  ['communication_rating', 'Communication'],
  ['cultural_fit_rating', 'Working together'],
  ['overall_rating', 'Overall'],
];

const RECOMMENDATIONS = [['', 'Choose one'], ['hire', 'Yes'], ['maybe', 'Maybe'], ['no_hire', 'No']];

const FeedbackModal = ({ interview, userType, onClose }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const isCompany = userType === 'associate';
  const form = useForm({ recommendation: '', strengths: '', areas_for_improvement: '', detailed_feedback: '' }, async (values) => {
    if (!values.overall_rating) throw new Error('Please give an overall rating.');
    await api.post('/interview/feedback', { interview_id: interview.interview_id, ...values });
    await refresh(client, '/interview');
    notify('Thank you, your feedback was sent.');
    onClose();
  });

  return (
    <Modal title="Interview feedback" onClose={onClose}>
      <form className="ui-form" onSubmit={form.submit}>
        <div className="is-wide">
          <Details items={[['Project', interview.request_title], ['When', formatDateTime(interview.scheduled_date)], ['Type', humanize(interview.interview_type)]]} />
        </div>
        {RATINGS.map(([name, label]) => (
          <RatingField key={name} label={label} value={form.values[name]} required={name === 'overall_rating'} onChange={(value) => form.set(name, value)} />
        ))}
        <Field className="is-wide" label={isCompany ? 'Would you hire them?' : 'Would you work with them?'} options={RECOMMENDATIONS} required {...form.field('recommendation')} />
        <Field className="is-wide" label="What went well" rows={2} {...form.field('strengths')} />
        <Field className="is-wide" label="What could be better" rows={2} {...form.field('areas_for_improvement')} />
        <Field className="is-wide" label="Anything else" rows={3} {...form.field('detailed_feedback')} />
        <div className="is-wide"><Alert>{form.error}</Alert></div>
        <div className="ui-form__actions">
          <Button variant="quiet" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={form.isSaving}>Send feedback</Button>
        </div>
      </form>
    </Modal>
  );
};

export default FeedbackModal;
