import { Button, Card, DataTable, Details, EmptyState, QueryView } from '../../components/ui';
import { formatDateTime, humanize } from '../../lib/format';
import { useApi } from '../../lib/queries';

const duration = (seconds) => {
  const hours = Math.floor(seconds / 3600);
  return hours > 0 ? `${hours} h ${Math.floor((seconds % 3600) / 60)} min` : `${Math.floor(seconds / 60)} min`;
};

const REVIEW_COLUMNS = [
  { header: 'Message', cell: (row) => row.excerpt },
  { header: 'From', cell: (row) => row.sender_email },
  { header: 'Role', cell: (row) => humanize(row.sender_type) },
  { header: 'Sent', cell: (row) => formatDateTime(row.sent_at) },
];

const SystemReport = () => {
  const report = useApi('/admin/reports', { staleTime: 0 });
  return (
    <QueryView query={report} select={(data) => data.data}>
      {({ generated_at: generatedAt, accounts, hiring, messages, system, messages_to_review: toReview }) => (
        <div className="ui-stack">
          <div className="ui-item__top">
            <p className="ui-item__text">Measured {formatDateTime(generatedAt)}</p>
            <Button size="sm" variant="outline" icon="arrow-clockwise" loading={report.isFetching} onClick={() => report.refetch()}>Measure again</Button>
          </div>
          <div className="ui-columns">
            <Card title="Hiring">
              <Details items={[
                ['Requests', hiring.requests], ['Answered', hiring.requests_answered], ['Typical time to answer', hiring.median_hours_to_answer !== null && `${hiring.median_hours_to_answer} hours`],
                ['Interviews finished', `${hiring.interviews_completed} of ${hiring.interviews}`], ['Hires', hiring.hires], ['Active contracts', hiring.active_contracts],
              ]} />
            </Card>
            <Card title="People and messages">
              <Details items={[
                ['Active accounts', accounts.total], ['New this month', accounts.new_30d], ['Signed in this week', accounts.active_7d],
                ['Messages today', messages.today], ['This week', messages.last_7d], ['Conversations this month', messages.conversations_30d],
              ]} />
            </Card>
            <Card title="Server">
              <Details items={[
                ['Database reply', `${system.database_ms.toFixed(1)} ms`], ['Database size', `${system.database_mb} MB`],
                ['Memory in use', `${system.memory_mb} MB`], ['Running for', duration(system.uptime_seconds)],
              ]} />
            </Card>
          </div>
          <Card title="Messages to look at" subtitle="Recent messages with words often used in scams or abuse. A match is a reason to read it, not proof.">
            {toReview.length === 0
              ? <EmptyState icon="shield-check" title="Nothing to review" />
              : <DataTable caption="Messages to look at" columns={REVIEW_COLUMNS} rows={toReview} rowKey="message_id" />}
          </Card>
        </div>
      )}
    </QueryView>
  );
};

export default SystemReport;
