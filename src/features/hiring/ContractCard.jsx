import { Avatar, StatusBadge } from '../../components/ui';
import { fileUrl, formatDate, formatRate } from '../../lib/format';

const DocumentLink = ({ path, children }) =>
  path && (
    <a className="ui-button ui-button--outline ui-button--sm" href={fileUrl(path)} target="_blank" rel="noopener noreferrer">
      <i className="bi bi-file-earmark-pdf" aria-hidden="true" />{children}
    </a>
  );

// One contract, seen by either side. `person` is the other party.
const ContractCard = ({ contract, person, children }) => (
  <article className="ui-item">
    <div className="ui-item__top">
      <div className="ui-person">
        <Avatar name={person.name} src={person.picture} />
        <div><h3>{person.name}</h3><p>{person.email}</p></div>
      </div>
      <StatusBadge status={contract.status} />
    </div>
    <div>
      <h4 className="ui-item__title">{contract.project_title}</h4>
      <p className="ui-item__text">{contract.project_description}</p>
    </div>
    <p className="ui-item__meta">
      <span>{formatRate(contract.agreed_rate, contract.rate_type)}</span>
      <span>{formatDate(contract.start_date)} to {formatDate(contract.actual_end_date || contract.expected_end_date)}</span>
      <span>{contract.signed_contract_pdf_path ? `Signed ${formatDate(contract.signed_contract_uploaded_at)}` : 'Waiting for signature'}</span>
    </p>
    <div className="ui-item__actions">
      <DocumentLink path={contract.contract_pdf_path}>Contract</DocumentLink>
      <DocumentLink path={contract.signed_contract_pdf_path}>Signed contract</DocumentLink>
      {children}
    </div>
  </article>
);

export default ContractCard;
