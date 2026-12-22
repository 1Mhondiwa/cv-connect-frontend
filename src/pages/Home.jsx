import { Link } from 'react-router-dom';
import DemoButtons from '../features/account/DemoButtons';

const STEPS = [
  ['file-earmark-person', 'Upload your CV', 'We read your skills, jobs and education from it, and you check the result.'],
  ['people', 'Get recommended', 'A person reads each company’s request and suggests the freelancers who fit.'],
  ['camera-video', 'Meet on a video call', 'Companies book an interview, and you both join it here in the browser.'],
  ['file-earmark-check', 'Sign and start', 'The contract, the signed copy and every message stay in one place.'],
];

const FOR_COMPANIES = [
  ['pencil-square', 'Describe the work', 'Tell us the skills, the budget and when you need someone.'],
  ['person-check', 'Compare a short list', 'See rates, experience and finished projects, side by side.'],
  ['star', 'Decide together', 'Rate each interview, then hire from the same screen.'],
];

const Steps = ({ items }) => (
  <ul className="site-steps">
    {items.map(([icon, title, text]) => (
      <li key={title}><i className={`bi bi-${icon}`} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></li>
    ))}
  </ul>
);

const Home = () => (
  <main>
    <section className="site-hero">
      <div className="site-wrap">
        <div>
          <h1>From CV to contract, in one place</h1>
          <p>CV Connect brings freelancers and companies together: recommendations by real people, video interviews, messages and signed contracts.</p>
          <div className="site-actions">
            <Link className="ui-button ui-button--primary" to="/register">Join as a freelancer</Link>
            <Link className="ui-button ui-button--outline" to="/company/apply">Hire a freelancer</Link>
          </div>
        </div>
        <img src="/assets/img/dashboard.webp" width="1440" height="900" alt="A company’s dashboard with its requests, interviews and hired freelancers" />
      </div>
    </section>

    <section className="site-section" id="how-it-works">
      <div className="site-wrap">
        <h2>How it works</h2>
        <p className="site-section__intro">For freelancers, everything starts with the CV you already have.</p>
        <Steps items={STEPS} />
      </div>
    </section>

    <section className="site-section site-section--dark" id="companies">
      <div className="site-wrap">
        <h2>For companies</h2>
        <p className="site-section__intro">Skip the long search. Say what you need and choose from people we suggest.</p>
        <Steps items={FOR_COMPANIES} />
      </div>
    </section>

    <section className="site-section" id="demo">
      <div className="site-wrap">
        <h2>Try it without an account</h2>
        <p className="site-section__intro">Open the demo as a company or as a freelancer. Everyone in it is invented, and it resets regularly.</p>
        <DemoButtons />
      </div>
    </section>
  </main>
);

export default Home;
