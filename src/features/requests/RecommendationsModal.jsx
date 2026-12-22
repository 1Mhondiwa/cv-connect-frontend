import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Avatar, Button, Details, EmptyState, Modal, QueryView, StatusBadge, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { errorMessage, formatRate, fullName, plural } from '../../lib/format';
import { refresh, useApi } from '../../lib/queries';

const Recommendation = ({ person, isBusy, onRespond, onMessage, onInterview, onHire }) => {
  const isHired = person.associate_response === 'hired';
  return (
    <article className={`ui-item ${person.is_highlighted ? 'ui-item--featured' : ''}`}>
      <div className="ui-item__top">
        <div className="ui-person">
          <Avatar name={fullName(person)} src={person.profile_picture_url} size={48} />
          <div><h3>{fullName(person)}</h3><p>{person.headline}</p></div>
        </div>
        {person.is_highlighted && <StatusBadge status="interested" label="Best match" />}
      </div>
      <Details
        items={[
          ['Availability', <StatusBadge key="availability" status={person.availability_status} />],
          ['Rate', formatRate(person.hourly_rate)],
          ['Finished here', person.completed_jobs?.length > 0 && plural(person.completed_jobs.length, 'project')],
          ['Your answer', person.associate_response && <StatusBadge key="answer" status={person.associate_response} />],
          ['Why we suggest them', person.admin_notes],
        ].filter(([, value]) => value)}
      />
      {!isHired && (
        <div className="ui-item__actions">
          <Button size="sm" icon="briefcase" onClick={() => onHire(person)}>Hire</Button>
          <Button size="sm" variant="outline" icon="calendar-plus" onClick={() => onInterview(person)}>Interview</Button>
          <Button size="sm" variant="outline" icon="chat-dots" onClick={() => onMessage(person)}>Message</Button>
          {person.associate_response !== 'interested' && <Button size="sm" variant="quiet" disabled={isBusy} onClick={() => onRespond(person, 'interested')}>Interested</Button>}
          {person.associate_response !== 'not_interested' && <Button size="sm" variant="quiet" disabled={isBusy} onClick={() => onRespond(person, 'not_interested')}>Not a fit</Button>}
        </div>
      )}
    </article>
  );
};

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
              <Recommendation key={person.recommendation_id} person={person} isBusy={isBusy} onRespond={respond} onMessage={onMessage} onInterview={onInterview} onHire={onHire} />
            ))}
          </div>
        )}
      </QueryView>
    </Modal>
  );
};

export default RecommendationsModal;
