import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button, Card, DataTable, EmptyState, QueryView, StatusBadge, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { errorMessage, formatDate } from '../../lib/format';
import { refresh, useApi } from '../../lib/queries';

const CompaniesPanel = () => {
  const client = useQueryClient();
  const { notify, confirm } = useNotify();
  const [busyId, setBusyId] = useState(null);

  const toggle = async (company) => {
    if (company.is_active && !(await confirm({ title: `Deactivate ${company.company_name || company.contact_person}?`, message: 'They cannot sign in until you activate them again.', action: 'Deactivate', danger: true }))) return;
    setBusyId(company.user_id);
    try {
      await api.put(`/admin/users/${company.user_id}/toggle-active`, {});
      await refresh(client, '/admin/associates');
    } catch (error) {
      notify(errorMessage(error), 'bad');
    } finally {
      setBusyId(null);
    }
  };

  const columns = [
    { header: 'Company', cell: (row) => row.company_name || '–' },
    { header: 'Contact', cell: (row) => <>{row.contact_person}<br /><small>{row.email}</small></> },
    { header: 'Industry', cell: (row) => row.industry },
    { header: 'Joined', cell: (row) => formatDate(row.created_at) },
    { header: 'Last seen', cell: (row) => formatDate(row.last_login) },
    { header: 'Status', cell: (row) => <StatusBadge status={row.is_active ? 'active' : 'inactive'} /> },
    { header: 'Action', cell: (row) => <Button size="sm" variant="quiet" loading={busyId === row.user_id} onClick={() => toggle(row)}>{row.is_active ? 'Deactivate' : 'Activate'}</Button> },
  ];

  return (
    <Card>
      <QueryView query={useApi('/admin/associates')} select={(data) => data.associates} empty={<EmptyState icon="building" title="No companies yet" />}>
        {(rows) => <DataTable caption="Companies" columns={columns} rows={rows} rowKey="associate_id" />}
      </QueryView>
    </Card>
  );
};

export default CompaniesPanel;
