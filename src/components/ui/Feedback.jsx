import Button from './Button';
import { errorMessage } from '../../lib/format';

export const Loading = ({ label = 'Loading' }) => (
  <div className="ui-state" role="status">
    <span className="spinner-border" style={{ color: 'var(--accent)' }} aria-hidden="true" />
    <p>{label}…</p>
  </div>
);

export const EmptyState = ({ icon = 'inbox', title, children, action }) => (
  <div className="ui-state">
    <i className={`bi bi-${icon} ui-state__icon`} aria-hidden="true" />
    <h3>{title}</h3>
    {children && <p>{children}</p>}
    {action}
  </div>
);

export const Alert = ({ tone = 'bad', children }) =>
  children ? <div className={`ui-alert ui-alert--${tone}`} role={tone === 'bad' ? 'alert' : 'status'}>{children}</div> : null;

// Shows a query's loading, error and empty states, and its content once there is any.
export const QueryView = ({ query, select = (data) => data, empty, children }) => {
  if (query.isPending) return <Loading />;
  if (query.isError) {
    return (
      <EmptyState icon="exclamation-triangle" title="This could not be loaded" action={<Button variant="outline" icon="arrow-clockwise" loading={query.isFetching} onClick={() => query.refetch()}>Try again</Button>}>
        {errorMessage(query.error, 'Check your connection and try again.')}
      </EmptyState>
    );
  }
  const data = select(query.data);
  if (empty && (!data || data.length === 0)) return empty;
  return children(data);
};
