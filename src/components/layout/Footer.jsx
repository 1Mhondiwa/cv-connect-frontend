import { Link } from 'react-router-dom';
import Brand from './Brand';

const GROUPS = [
  ['Product', [['/#how-it-works', 'How it works'], ['/#demo', 'Try the demo'], ['/login', 'Sign in']]],
  ['Join', [['/register', 'As a freelancer'], ['/company/apply', 'As a company'], ['/contact', 'Contact']]],
  ['Source code', [['https://github.com/1Mhondiwa/cv-connect-frontend', 'Website'], ['https://github.com/1Mhondiwa/cv-connect-backend', 'API'], ['https://github.com/1Mhondiwa/cv-connect-mobile', 'Mobile app']]],
];

const Footer = () => (
  <footer className="site-footer">
    <div className="site-wrap">
      <div>
        <Brand />
        <p>Designed and built by <a href="https://www.tapiwanashe.dev">Tapiwanashe Mhondiwa</a> in Johannesburg, © {new Date().getFullYear()}.</p>
      </div>
      <nav aria-label="Footer">
        {GROUPS.map(([title, links]) => (
          <div key={title}>
            <h2>{title}</h2>
            <ul>{links.map(([to, label]) => <li key={to}>{to.startsWith('http') ? <a href={to}>{label}</a> : <Link to={to}>{label}</Link>}</li>)}</ul>
          </div>
        ))}
      </nav>
    </div>
  </footer>
);

export default Footer;
