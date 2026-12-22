import { Outlet } from 'react-router-dom';
import Footer from './Footer';
import Navbar from './Navbar';
import './site.css';

const PublicLayout = () => (
  <div className="site">
    <Navbar />
    <Outlet />
    <Footer />
  </div>
);

export default PublicLayout;
