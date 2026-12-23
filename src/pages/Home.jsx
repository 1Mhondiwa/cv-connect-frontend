import { Link } from 'react-router-dom';
import DemoButtons from '../features/account/DemoButtons';
import CvReader from '../features/landing/CvReader';
import DemoFilm from '../features/landing/DemoFilm';
import HireStory from '../features/landing/HireStory';
import '../features/landing/landing.css';

const SIDES = [
  {
    id: 'freelancers', title: 'For freelancers', to: '/register', action: 'Join as a freelancer',
    points: ['Your profile fills itself in from the CV you already have.', 'Companies come to you, with the work and the budget written down.', 'Feedback after every interview, so you know where you stand.'],
  },
  {
    id: 'companies', title: 'For companies', to: '/company/apply', action: 'Hire a freelancer',
    points: ['Describe the work once, and choose from people who fit it.', 'Rates, experience and finished projects, side by side.', 'Interview, contract and messages in one place.'],
  },
];

const QUESTIONS = [
  ['Is this a real service?', 'It is a complete, working product, designed and built by one developer, Tapiwanashe Mhondiwa. The people in the demo are invented. The source code is public.'],
  ['What happens to the CV I try here?', 'It is read in memory and the result goes back to your screen. Neither the file nor the result is saved.'],
  ['Who sees my CV after I join?', 'You, our staff, and the companies you are recommended to. Files open through links that expire.'],
  ['Can anyone listen in on an interview?', 'Video and sound are encrypted and travel between the two browsers. Only the company and the freelancer on the interview can join, and nothing is recorded.'],
];

const Home = () => (
  <main className="landing">
    <section className="landing-hero">
      <div className="site-wrap">
        <h1>From CV to contract, in one place</h1>
        <div className="landing-hero__intro">
          <p>CV Connect brings freelancers and companies together. It reads the CV, a person makes the match, and the interview, contract and messages all happen here.</p>
          <div className="site-actions">
            <Link className="ui-button" to="/register">Join as a freelancer</Link>
            <Link className="ui-button ui-button--line" to="/company/apply">Hire a freelancer</Link>
          </div>
        </div>
        <CvReader />
      </div>
    </section>

    <section className="site-section" id="how-it-works">
      <div className="site-wrap"><HireStory /></div>
    </section>

    <section className="landing-sides" aria-label="For freelancers and companies">
      {SIDES.map(({ id, title, points, to, action }) => (
        <div key={id} id={id}>
          <h2>{title}</h2>
          <ul>{points.map((point) => <li key={point}>{point}</li>)}</ul>
          <Link className="ui-button" to={to}>{action}</Link>
        </div>
      ))}
    </section>

    <section className="site-section landing-demo" id="demo">
      <div className="site-wrap">
        <div>
          <h2>Walk in and look around</h2>
          <p className="site-section__intro">Open the whole product as either side, without an account. Open both in two windows and you can call yourself.</p>
          <DemoButtons />
          <p className="landing-demo__phone">There is a phone app too. <a href="https://cv-connect-mobile.vercel.app">Try it on your phone</a>.</p>
        </div>
        <DemoFilm />
      </div>
    </section>

    <section className="site-section landing-questions">
      <div className="site-wrap">
        <h2>Fair questions</h2>
        <div>
          {QUESTIONS.map(([question, answer]) => <details key={question} name="questions"><summary>{question}</summary><p>{answer}</p></details>)}
        </div>
      </div>
    </section>
  </main>
);

export default Home;
