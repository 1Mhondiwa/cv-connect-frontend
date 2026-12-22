const Card = ({ title, subtitle, actions, className = '', children }) => (
  <section className={`ui-card ${className}`}>
    {(title || actions) && (
      <header className="ui-card__header">
        <div className="ui-card__heading">
          {title && <h2 className="ui-card__title">{title}</h2>}
          {subtitle && <p className="ui-card__subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="ui-card__actions">{actions}</div>}
      </header>
    )}
    {children}
  </section>
);

export default Card;
