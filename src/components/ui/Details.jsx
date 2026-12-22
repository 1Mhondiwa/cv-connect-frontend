// Label and value pairs; empty values are left out.
export const Details = ({ items }) => (
  <dl className="ui-details">
    {items.filter(([, value]) => value || value === 0).map(([label, value]) => (
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
    ))}
  </dl>
);

export const Tags = ({ items = [], label }) => (
  <ul className="ui-tags" aria-label={label}>
    {items.map((item) => <li key={item}>{item}</li>)}
  </ul>
);
