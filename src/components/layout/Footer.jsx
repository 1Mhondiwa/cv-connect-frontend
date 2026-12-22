import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="site-footer">
    <div className="site-wrap">
      <p>© {new Date().getFullYear()} CV Connect. Built by <a href="https://www.tapiwanashe.dev">Tapiwanashe Mhondiwa</a>.</p>
      <nav aria-label="Footer">
        <Link to="/contact">Contact</Link>
        <Link to="/company/apply">Join as a company</Link>
        <a href="https://github.com/1Mhondiwa/cv-connect-frontend">Source code</a>
      </nav>
    </div>
  </footer>
);

export default Footer;
