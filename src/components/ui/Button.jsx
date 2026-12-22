const Button = ({ variant = 'primary', size, icon, loading = false, disabled, className = '', children, ...rest }) => (
  <button
    type="button"
    className={['ui-button', `ui-button--${variant}`, size && `ui-button--${size}`, className].filter(Boolean).join(' ')}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    {...rest}
  >
    {loading ? <span className="spinner-border spinner-border-sm" aria-hidden="true" /> : icon && <i className={`bi bi-${icon}`} aria-hidden="true" />}
    {children}
  </button>
);

export default Button;
