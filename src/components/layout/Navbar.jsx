import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { homeOf } from '../../lib/roles';

const LINKS = [['/#how-it-works', 'How it works'], ['/#companies', 'For companies'], ['/contact', 'Contact']];

const Navbar = () => {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);
  return (
    <header className="site-nav">
      <div className="site-wrap">
        <Link to="/" className="site-nav__brand" onClick={close}>
          <img src="/assets/img/cv-connect_logo.png" alt="" width="36" height="36" />CV Connect
        </Link>
        <button type="button" className="site-nav__toggle" aria-label="Toggle menu" aria-expanded={isOpen} aria-controls="site-links" onClick={() => setIsOpen(!isOpen)}>
          <i className={`bi bi-${isOpen ? 'x-lg' : 'list'}`} aria-hidden="true" />
        </button>
        <nav id="site-links" className={isOpen ? 'is-open' : ''} aria-label="Main">
          {LINKS.map(([to, label]) => <Link key={to} to={to} onClick={close}>{label}</Link>)}
          {user ? (
            <Link className="ui-button ui-button--primary ui-button--sm" to={homeOf(user)} onClick={close}>Open dashboard</Link>
          ) : (
            <>
              <NavLink to="/login" onClick={close}>Sign in</NavLink>
              <Link className="ui-button ui-button--primary ui-button--sm" to="/register" onClick={close}>Join</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
