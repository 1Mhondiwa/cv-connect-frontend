import { StatusBadge, Tags } from '../../components/ui';
import { formatDate, humanize } from '../../lib/format';

// A company's request for a freelancer, as both the company and staff see it
const RequestCard = ({ request, children }) => (
  <article className="ui-item">
    <div className="ui-item__top">
      <div>
        <h3 className="ui-item__title">{request.title}</h3>
        {request.associate_email && <p className="ui-item__text">{request.company_name}</p>}
      </div>
      <StatusBadge status={request.status} label={{ provided: 'People recommended' }[request.status]} />
    </div>
    <p className="ui-item__text">{request.description}</p>
    <Tags items={request.required_skills} label="Skills" />
    <p className="ui-item__meta">
      <span>{request.min_experience}+ years</span>
      <span>{request.preferred_location || 'Any location'}</span>
      {request.budget_range && <span>{request.budget_range}</span>}
      <span>{humanize(request.urgency_level)} priority</span>
      <span>Sent {formatDate(request.created_at)}</span>
    </p>
    <div className="ui-item__actions">{children}</div>
  </article>
);

export default RequestCard;
