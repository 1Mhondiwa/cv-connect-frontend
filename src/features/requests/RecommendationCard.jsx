import { Avatar, Button, Details, StatusBadge } from '../../components/ui';
import { formatRate, fullName, plural } from '../../lib/format';

// A suggested freelancer, as the company sees them
const RecommendationCard = ({ person, isBusy, onRespond, onMessage, onInterview, onHire }) => {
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

export default RecommendationCard;
