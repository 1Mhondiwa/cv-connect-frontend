import { Card, DataTable, EmptyState, QueryView, StatusBadge } from '../../components/ui';
import { formatDate } from '../../lib/format';
import { useApi } from '../../lib/queries';

const COLUMNS = [
  { header: 'Freelancer', cell: (row) => `${row.freelancer_first_name} ${row.freelancer_last_name}` },
  { header: 'Company', cell: (row) => row.associate_name },
  { header: 'Project', cell: (row) => row.project_title },
  { header: 'Hired', cell: (row) => formatDate(row.hire_date) },
  { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
];

const RecentHires = () => (
  <Card title="Recent hires">
    <QueryView query={useApi('/hiring/recent-hires')} select={(data) => data.hires} empty={<EmptyState icon="briefcase" title="No hires yet" />}>
      {(rows) => <DataTable caption="Recent hires" columns={COLUMNS} rows={rows} rowKey="hire_id" />}
    </QueryView>
  </Card>
);

export default RecentHires;
