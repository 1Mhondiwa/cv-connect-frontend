import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { EmptyState, Modal, QueryView, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { errorMessage } from '../../lib/format';
import { refresh, useApi } from '../../lib/queries';
import RecommendationCard from './RecommendationCard';

const RecommendationsModal = ({ request, onClose, onMessage, onInterview, onHire }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const [isBusy, setIsBusy] = useState(false);
  const path = `/associate/freelancer-requests/${request.request_id}/recommendations`;

  const respond = async (person, response) => {
    setIsBusy(true);
    try {
      await api.post(`/associate/freelancer-requests/${request.request_id}/respond`, { freelancer_id: person.freelancer_id, response, notes: '' });
      await refresh(client, path, '/associate/freelancer-requests');
    } catch (error) {
      notify(errorMessage(error), 'bad');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <Modal title={`People for “${request.title}”`} size="lg" onClose={onClose}>
      <QueryView query={useApi(path)} select={(data) => data.recommendations} empty={<EmptyState icon="people" title="Nobody recommended yet" />}>
        {(people) => (
          <div className="ui-grid">
            {people.map((person) => (
              <RecommendationCard key={person.recommendation_id} person={person} isBusy={isBusy} onRespond={respond} onMessage={onMessage} onInterview={onInterview} onHire={onHire} />
            ))}
          </div>
        )}
      </QueryView>
    </Modal>
  );
};

export default RecommendationsModal;
