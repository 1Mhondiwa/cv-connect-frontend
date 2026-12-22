import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button, Card, EmptyState, QueryView, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { errorMessage, plural } from '../../lib/format';
import { refresh, useApi } from '../../lib/queries';
import HireModal from '../hiring/HireModal';
import ScheduleModal from '../interviews/ScheduleModal';
import RecommendationsModal from './RecommendationsModal';
import RequestCard from './RequestCard';

// A company's own requests, and the path from a recommendation to a hire
const MyRequests = ({ onCreate, onOpenConversation }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  // { view: 'people' | 'interview' | 'hire', request, person? }
  const [opened, setOpened] = useState(null);
  const backToPeople = () => setOpened(({ request }) => ({ view: 'people', request }));

  const message = async (person) => {
    try {
      const response = await api.post('/message/conversations', { freelancer_id: person.freelancer_id });
      await refresh(client, '/message/conversations');
      onOpenConversation(response.data.conversation.conversation_id);
    } catch (error) {
      notify(errorMessage(error), 'bad');
    }
  };

  return (
    <Card actions={<Button icon="plus-lg" onClick={onCreate}>New request</Button>}>
      <QueryView
        query={useApi('/associate/freelancer-requests')}
        select={(data) => data.requests}
        empty={<EmptyState icon="list-check" title="No requests yet">Tell us who you need and we will recommend people.</EmptyState>}
      >
        {(requests) => (
          <div className="ui-grid">
            {requests.map((request) => (
              <RequestCard key={request.request_id} request={request}>
                {Number(request.recommendation_count) > 0
                  ? <Button size="sm" icon="people" onClick={() => setOpened({ view: 'people', request })}>See {plural(request.recommendation_count, 'recommendation')}</Button>
                  : <p className="ui-item__text">We are looking for the right people.</p>}
              </RequestCard>
            ))}
          </div>
        )}
      </QueryView>

      {opened?.view === 'people' && (
        <RecommendationsModal
          request={opened.request}
          onClose={() => setOpened(null)}
          onMessage={message}
          onInterview={(person) => setOpened({ ...opened, view: 'interview', person })}
          onHire={(person) => setOpened({ ...opened, view: 'hire', person })}
        />
      )}
      {opened?.view === 'interview' && <ScheduleModal freelancer={opened.person} request={opened.request} onClose={backToPeople} />}
      {opened?.view === 'hire' && <HireModal freelancer={opened.person} request={opened.request} onClose={backToPeople} />}
    </Card>
  );
};

export default MyRequests;
