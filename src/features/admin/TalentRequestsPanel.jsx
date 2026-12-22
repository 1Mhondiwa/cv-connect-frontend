import { useState } from 'react';
import { Button, Card, EmptyState, Field, QueryView } from '../../components/ui';
import { useApi } from '../../lib/queries';
import RecommendModal from '../requests/RecommendModal';
import RequestCard from '../requests/RequestCard';

const FILTERS = [['', 'All requests'], ['pending', 'Waiting for us'], ['provided', 'People recommended'], ['completed', 'Completed']];

// Requests from companies, for staff to answer
const TalentRequestsPanel = () => {
  const [status, setStatus] = useState('');
  const [opened, setOpened] = useState(null);
  return (
    <Card actions={<Field label="Show" options={FILTERS} value={status} onChange={(event) => setStatus(event.target.value)} />}>
      <QueryView
        query={useApi('/admin/associate-requests', { params: { limit: 100 } })}
        select={(data) => data.requests.filter((request) => !status || request.status === status)}
        empty={<EmptyState icon="list-check" title="No requests here" />}
      >
        {(requests) => (
          <div className="ui-grid">
            {requests.map((request) => (
              <RequestCard key={request.request_id} request={request}>
                {request.status !== 'completed' && (
                  <Button size="sm" icon="people" variant={request.status === 'pending' ? 'primary' : 'outline'} onClick={() => setOpened(request)}>
                    {Number(request.recommendation_count) > 0 ? 'Change recommendations' : 'Recommend people'}
                  </Button>
                )}
              </RequestCard>
            ))}
          </div>
        )}
      </QueryView>
      {opened && <RecommendModal request={opened} onClose={() => setOpened(null)} />}
    </Card>
  );
};

export default TalentRequestsPanel;
