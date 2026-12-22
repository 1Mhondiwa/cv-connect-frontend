import { Link } from 'react-router-dom';

const Brand = ({ onClick }) => (
  <Link to="/" className="site-nav__brand" onClick={onClick}>
    <img src="/assets/img/cv-connect_logo.png" alt="" width="36" height="36" />CV Connect
  </Link>
);

export default Brand;
