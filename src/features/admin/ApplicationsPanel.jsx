import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Card, DataTable, Details, EmptyState, Field, Modal, QueryView, StatusBadge, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { formatDate } from '../../lib/format';
import { refresh, useApi } from '../../lib/queries';
import { useForm } from '../../lib/useForm';
import { isStrongPassword } from '../account/password';

const APPLICATIONS = '/associate-request/requests';

const ReviewModal = ({ application, onClose }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const form = useForm({ status: 'approved', password: '', review_notes: '' }, async (values) => {
    if (values.status === 'approved' && !isStrongPassword(values.password)) {
      throw new Error('The password needs 8 characters with upper and lower case, a number and a symbol.');
    }
    await api.put(`${APPLICATIONS}/${application.request_id}/review`, values);
    await refresh(client, APPLICATIONS, '/admin/associates', '/admin/stats');
    notify(values.status === 'approved' ? 'Approved. Their account is ready.' : 'The application was declined.');
    onClose();
  });
  const isApproving = form.values.status === 'approved';

  return (
    <Modal title={application.company_name || application.contact_person} onClose={onClose}>
      <form className="ui-form" onSubmit={form.submit}>
        <div className="is-wide">
          <Details items={[
            ['Contact', application.contact_person], ['Email', application.email], ['Phone', application.phone],
            ['Industry', application.industry], ['Website', application.website], ['Why they applied', application.request_reason],
          ]} />
        </div>
        <Field className="is-wide" label="Decision" options={[['approved', 'Approve'], ['rejected', 'Decline']]} {...form.field('status')} />
        {isApproving && <Field className="is-wide" label="Temporary password" required autoComplete="off" hint="They must change it when they first sign in." {...form.field('password')} />}
        <Field className="is-wide" label="Notes" rows={2} {...form.field('review_notes')} />
        <div className="is-wide"><Alert>{form.error}</Alert></div>
        <div className="ui-form__actions">
          <Button variant="quiet" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant={isApproving ? 'primary' : 'danger'} loading={form.isSaving}>{isApproving ? 'Approve and create account' : 'Decline'}</Button>
        </div>
      </form>
    </Modal>
  );
};

// Companies that asked to join
const ApplicationsPanel = () => {
  const [opened, setOpened] = useState(null);
  const columns = [
    { header: 'Company', cell: (row) => row.company_name || '–' },
    { header: 'Contact', cell: (row) => <>{row.contact_person}<br /><small>{row.email}</small></> },
    { header: 'Industry', cell: (row) => row.industry },
    { header: 'Applied', cell: (row) => formatDate(row.created_at) },
    { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
    { header: 'Action', cell: (row) => (row.status === 'pending' ? <Button size="sm" onClick={() => setOpened(row)}>Review</Button> : `Reviewed ${formatDate(row.reviewed_at)}`) },
  ];
  return (
    <Card>
      <QueryView query={useApi(APPLICATIONS)} select={(data) => data.data?.requests ?? data.requests} empty={<EmptyState icon="inbox" title="No applications yet" />}>
        {(rows) => <DataTable caption="Company applications" columns={columns} rows={rows} rowKey="request_id" />}
      </QueryView>
      {opened && <ReviewModal application={opened} onClose={() => setOpened(null)} />}
    </Card>
  );
};

export default ApplicationsPanel;
