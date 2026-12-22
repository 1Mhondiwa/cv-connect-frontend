import { useId } from 'react';

// A labelled input. `options` makes it a select, `rows` makes it a text area.
const Field = ({ label, hint, error, options, rows, suggestions, className = '', required, ...rest }) => {
  const id = useId();
  const noteId = `${id}-note`;
  const shared = {
    id,
    required,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error || hint ? noteId : undefined,
    ...rest,
  };
  const list = suggestions && `${id}-list`;
  return (
    <div className={`ui-field ${className}`}>
      <label htmlFor={id}>{label}{required && <span className="ui-field__required" aria-hidden="true"> *</span>}</label>
      {options ? (
        <select {...shared} className="form-select">
          {options.map((option) => {
            const [value, text] = Array.isArray(option) ? option : [option, option];
            return <option key={value} value={value}>{text}</option>;
          })}
        </select>
      ) : rows ? (
        <textarea {...shared} rows={rows} className="form-control" />
      ) : (
        <input {...shared} list={list} className="form-control" />
      )}
      {list && <datalist id={list}>{suggestions.map((value) => <option key={value} value={value} />)}</datalist>}
      {(error || hint) && <p id={noteId} className={error ? 'ui-field__error' : 'ui-field__hint'}>{error || hint}</p>}
    </div>
  );
};

export default Field;
