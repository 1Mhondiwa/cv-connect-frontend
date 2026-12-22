const STARS = [1, 2, 3, 4, 5];

export const Rating = ({ value, label }) => {
  if (!value) return null;
  return (
    <span className="ui-rating" role="img" aria-label={`${label ? `${label}: ` : ''}${value} out of 5`}>
      {STARS.map((star) => (
        <i key={star} className={`bi ${value >= star ? 'bi-star-fill' : value >= star - 0.5 ? 'bi-star-half' : 'bi-star'}`} aria-hidden="true" />
      ))}
    </span>
  );
};

export const RatingField = ({ label, value, onChange, required }) => (
  <fieldset className="ui-rating-field">
    <legend>{label}{required && <span className="ui-field__required" aria-hidden="true"> *</span>}</legend>
    <div className="ui-rating">
      {STARS.map((star) => (
        <button key={star} type="button" aria-label={`${star} out of 5`} aria-pressed={value === star} onClick={() => onChange(star)}>
          <i className={`bi ${value >= star ? 'bi-star-fill' : 'bi-star'}`} aria-hidden="true" />
        </button>
      ))}
      <span className="ui-rating-field__value">{value ? `${value} / 5` : 'Not rated'}</span>
    </div>
  </fieldset>
);
