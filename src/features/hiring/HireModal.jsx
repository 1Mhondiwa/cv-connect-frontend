import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Field, Modal, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { fullName } from '../../lib/format';
import { MAX_MEGABYTES, pdfProblem, toFormData } from '../../lib/files';
import { refresh } from '../../lib/queries';
import { useForm } from '../../lib/useForm';

const RATE_TYPES = [['hourly', 'Per hour'], ['daily', 'Per day'], ['monthly', 'Per month'], ['fixed', 'Fixed price']];

const HireModal = ({ freelancer, request, onClose }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const form = useForm(
    { project_title: request.title, project_description: request.description, agreed_rate: '', rate_type: 'hourly', start_date: '', expected_end_date: '', contract_pdf: null },
    async (values) => {
      const problem = pdfProblem(values.contract_pdf);
      if (problem) throw new Error(problem);
      if (values.expected_end_date < values.start_date) throw new Error('The end date must be after the start date.');
      await api.post('/hiring/hire', toFormData({ ...values, request_id: request.request_id, freelancer_id: freelancer.freelancer_id }));
      await refresh(client, '/associate/hired-freelancers', '/associate/freelancer-requests', '/associate/activity');
      notify(`${freelancer.first_name} is hired. They can now sign the contract.`);
      onClose();
    }
  );

  return (
    <Modal title={`Hire ${fullName(freelancer)}`} onClose={onClose}>
      <form className="ui-form" onSubmit={form.submit}>
        <Field className="is-wide" label="Project" required {...form.field('project_title')} />
        <Field className="is-wide" label="What they will do" rows={3} {...form.field('project_description')} />
        <Field label="Rate (ZAR)" type="number" min="1" step="0.01" required {...form.field('agreed_rate')} />
        <Field label="Paid" options={RATE_TYPES} {...form.field('rate_type')} />
        <Field label="Starts" type="date" required {...form.field('start_date')} />
        <Field label="Ends" type="date" required min={form.values.start_date} {...form.field('expected_end_date')} />
        <Field className="is-wide" label="Contract" type="file" accept="application/pdf" required hint={`PDF, up to ${MAX_MEGABYTES} MB`} onChange={(event) => form.set('contract_pdf', event.target.files[0])} />
        <div className="is-wide"><Alert>{form.error}</Alert></div>
        <div className="ui-form__actions">
          <Button variant="quiet" onClick={onClose}>Cancel</Button>
          <Button type="submit" icon="briefcase" loading={form.isSaving}>Hire</Button>
        </div>
      </form>
    </Modal>
  );
};

export default HireModal;
