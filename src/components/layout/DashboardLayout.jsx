import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Avatar } from '../ui';
import './DashboardLayout.css';

// The frame every signed-in screen shares: sidebar, top bar and page heading.
// `sections`: [{ title, items: [{ id, label, icon, description? }] }]
// `badges`: how many things wait behind a link, by its id
const DashboardLayout = ({ portal, sections, badges = {}, active, onSelect, user, children }) => {
  const { logout } = useAuth();
  const [isNarrow, setIsNarrow] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const current = sections.flatMap((section) => section.items).find((item) => item.id === active);

  const select = (id) => {
    setIsMenuOpen(false);
    onSelect(id);
    window.scrollTo({ top: 0 });
  };
  // One button: narrows the sidebar on a wide screen, opens it on a small one
  const toggle = () => {
    if (window.matchMedia('(max-width: 991px)').matches) setIsMenuOpen((open) => !open);
    else setIsNarrow((narrow) => !narrow);
  };

  return (
    <div className={`dash ${isNarrow ? 'dash--narrow' : ''} ${isMenuOpen ? 'dash--menu' : ''}`}>
      <a className="dash__skip" href="#dash-content">Skip to content</a>

      <aside id="dash-sidebar" className="dash__sidebar">
        <div className="dash__brand">
          <img src="/assets/img/cv-connect_logo.png" alt="" width="32" height="32" />
          <div><strong>CV Connect</strong><small>{portal}</small></div>
        </div>
        <nav aria-label="Dashboard">
          {sections.map((section) => (
            <div key={section.title} className="dash__section">
              <h2>{section.title}</h2>
              {section.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="dash__link"
                  aria-current={item.id === active ? 'page' : undefined}
                  title={isNarrow ? item.label : undefined}
                  onClick={() => select(item.id)}
                >
                  <i className={`bi bi-${item.icon}`} aria-hidden="true" />
                  <span>{item.label}</span>
                  {badges[item.id] > 0 && <b className="dash__count"><span className="visually-hidden">, </span>{badges[item.id]}<span className="visually-hidden"> waiting</span></b>}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <button
          type="button"
          className="dash__link dash__link--exit"
          title={isNarrow ? 'Sign out' : undefined}
          onClick={logout}
        >
          <i className="bi bi-box-arrow-right" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </aside>
      <button type="button" className="dash__shade" aria-label="Close menu" tabIndex={isMenuOpen ? 0 : -1} onClick={() => setIsMenuOpen(false)} />

      <header className="dash__top">
        <button type="button" className="dash__toggle" aria-label="Toggle menu" aria-controls="dash-sidebar" aria-expanded={isMenuOpen || !isNarrow} onClick={toggle}>
          <i className="bi bi-list" aria-hidden="true" />
        </button>
        <div className="dash__user">
          <div><strong>{user.name}</strong><small>{user.role}</small></div>
          <Avatar name={user.name} src={user.picture} size={36} />
        </div>
      </header>

      <main id="dash-content" className="dash__main" tabIndex={-1}>
        <div className="dash__heading">
          <h1>{current?.label}</h1>
          {current?.description && <p>{current.description}</p>}
        </div>
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
