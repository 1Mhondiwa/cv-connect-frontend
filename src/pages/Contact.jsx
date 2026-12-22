import { Link } from 'react-router-dom';
import { Card } from '../components/ui';

const Contact = () => (
  <main className="site-section site-text">
    <div className="site-wrap">
      <h1>Contact</h1>
      <p className="site-section__intro">CV Connect is designed and built by Tapiwanashe Mhondiwa in Johannesburg, South Africa.</p>
      <div className="ui-columns">
        <Card title="Hire through CV Connect"><p>Tell us about your company. We review every application by hand.</p><Link className="ui-button ui-button--primary" to="/company/apply">Join as a company</Link></Card>
        <Card title="Talk to the developer"><p>For questions about the product, or about building something like it.</p><a className="ui-button ui-button--outline" href="https://www.tapiwanashe.dev">Visit tapiwanashe.dev</a></Card>
        <Card title="Report a problem"><p>The code is public. Open an issue and say what you expected to happen.</p><a className="ui-button ui-button--outline" href="https://github.com/1Mhondiwa/cv-connect-frontend/issues">Open an issue</a></Card>
      </div>
    </div>
  </main>
);

export default Contact;
