import { Card, DataTable, EmptyState, QueryView, StatusBadge } from '../../components/ui';
import { formatDateTime, humanize } from '../../lib/format';
import { useApi } from '../../lib/queries';

const COLUMNS = [
  { header: 'What', cell: (row) => row.details || humanize(row.activity_type) },
  { header: 'When', cell: (row) => formatDateTime(row.activity_date) },
  { header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
];

const ActivityList = ({ role }) => (
  <Card title="Recent activity">
    <QueryView query={useApi(`/${role}/activity`)} select={(data) => data.activities} empty={<EmptyState icon="clock-history" title="Nothing here yet" />}>
      {(rows) => <DataTable caption="Recent activity" columns={COLUMNS} rows={rows} rowKey="activity_id" />}
    </QueryView>
  </Card>
);

export default ActivityList;
