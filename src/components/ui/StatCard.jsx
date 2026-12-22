// One number and what it means. `onClick` turns the card into a shortcut.
const StatCard = ({ icon, label, value, note, onClick }) => {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag className="ui-stat" {...(onClick && { type: 'button', onClick })}>
      <i className={`bi bi-${icon} ui-stat__icon`} aria-hidden="true" />
      <span className="ui-stat__label">{label}</span>
      <span className="ui-stat__value">{value ?? '–'}</span>
      {note && <span className="ui-stat__note">{note}</span>}
    </Tag>
  );
};

export const StatGrid = ({ children }) => <div className="ui-stats">{children}</div>;

export default StatCard;
