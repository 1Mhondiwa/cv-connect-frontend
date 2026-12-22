import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Field, Modal, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { fullName } from '../../lib/format';
import { refresh } from '../../lib/queries';
import { useForm } from '../../lib/useForm';

const TYPES = [['video', 'Video call in CV Connect'], ['phone', 'Phone'], ['in_person', 'In person']];
const DURATIONS = [30, 45, 60, 90, 120].map((minutes) => [minutes, `${minutes} minutes`]);

// The value a date-time input expects, in the visitor's own time zone
const toInputValue = (date) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

const ScheduleModal = ({ freelancer, request, onClose }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const form = useForm(
    { interview_type: 'video', scheduled_date: '', duration_minutes: 60, location: '', interview_notes: '', invitation_message: '' },
    async (values) => {
      await api.post('/interview/schedule', {
        ...values,
        // Sent with its time zone, so it means the same moment everywhere
        scheduled_date: new Date(values.scheduled_date).toISOString(),
        duration_minutes: Number(values.duration_minutes),
        request_id: request.request_id,
        freelancer_id: freelancer.freelancer_id,
      });
      await refresh(client, '/interview', '/associate/activity');
      notify(`${freelancer.first_name} has been invited.`);
      onClose();
    }
  );

  return (
    <Modal title={`Interview ${fullName(freelancer)}`} onClose={onClose}>
      <form className="ui-form" onSubmit={form.submit}>
        <p className="is-wide ui-item__text">For: <strong>{request.title}</strong></p>
        <Field label="Type" options={TYPES} {...form.field('interview_type')} />
        <Field label="Length" options={DURATIONS} {...form.field('duration_minutes')} />
        <Field className="is-wide" label="Date and time" type="datetime-local" required min={toInputValue(new Date(Date.now() + 5 * 60000))} {...form.field('scheduled_date')} />
        {form.values.interview_type === 'in_person' && <Field className="is-wide" label="Address" required {...form.field('location')} />}
        <Field className="is-wide" label="Message to the freelancer" rows={2} {...form.field('invitation_message')} />
        <Field className="is-wide" label="What to prepare" rows={2} {...form.field('interview_notes')} />
        <div className="is-wide"><Alert>{form.error}</Alert></div>
        <div className="ui-form__actions">
          <Button variant="quiet" onClick={onClose}>Cancel</Button>
          <Button type="submit" icon="calendar-check" loading={form.isSaving}>Send invitation</Button>
        </div>
      </form>
    </Modal>
  );
};

export default ScheduleModal;
