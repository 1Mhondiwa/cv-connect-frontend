import { useEffect, useRef, useState } from 'react';
import ContractCard from '../hiring/ContractCard';
import RecommendationCard from '../requests/RecommendationCard';
import RequestCard from '../requests/RequestCard';
import { Avatar } from '../../components/ui';
import { CONTRACT, MESSAGES, RECOMMENDED, REQUEST } from './samples';

const Call = () => (
  <div className="story-call">
    <header><i className="bi bi-camera-video" aria-hidden="true" />{REQUEST.title}<span className="badge bg-success">12:48</span></header>
    <div className="story-call__people">
      {['Amara Okafor', 'Naledi Khumalo'].map((name) => <figure key={name}><Avatar name={name} size={84} /><figcaption>{name}</figcaption></figure>)}
    </div>
    <footer>{['mic', 'camera-video', 'laptop', 'telephone-x'].map((icon) => <span key={icon}><i className={`bi bi-${icon}`} aria-hidden="true" /></span>)}</footer>
  </div>
);

const Start = () => (
  <div className="ui-stack">
    <ContractCard contract={CONTRACT} person={{ name: 'Amara Okafor', email: 'Senior Full-Stack Developer' }} />
    <div className="story-chat">
      {MESSAGES.map(({ text, isMine }) => <p key={text} className={isMine ? 'is-mine' : ''}>{text}</p>)}
    </div>
  </div>
);

const STEPS = [
  { id: 'ask', title: 'Say what you need', text: 'Naledi needs a new checkout. They describe the work, the skills and the budget in one short form.', picture: <RequestCard request={REQUEST} /> },
  { id: 'compare', title: 'Get a short list from a person', text: 'Someone reads the request and suggests people who fit, with the reason for each. No keyword score decides.', picture: <div className="ui-stack">{RECOMMENDED.map((person) => <RecommendationCard key={person.recommendation_id} person={person} />)}</div> },
  { id: 'meet', title: 'Meet face to face', text: 'The interview opens in the browser. Only the two people on the invitation can join, and nothing needs installing.', picture: <Call /> },
  { id: 'start', title: 'Sign and start', text: 'The contract, the signed copy and every message stay together, so nobody searches an inbox later.', picture: <Start /> },
];

// Follows one invented hire with the same cards the app itself uses.
const HireStory = () => {
  const [current, setCurrent] = useState(STEPS[0].id);
  const listRef = useRef(null);

  useEffect(() => {
    // A step is current while it crosses the middle of the screen
    const observer = new IntersectionObserver(
      (entries) => entries.filter((entry) => entry.isIntersecting).forEach((entry) => setCurrent(entry.target.id)),
      { rootMargin: '-50% 0px -50% 0px' }
    );
    [...listRef.current.children].forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="story">
      <div className="story__index">
        <h2>One hire, start to finish</h2>
        <nav aria-label="Steps of a hire">
          {STEPS.map(({ id, title }) => <a key={id} href={`#${id}`} aria-current={current === id ? 'step' : undefined}>{title}</a>)}
        </nav>
      </div>
      <ol className="story__steps" ref={listRef}>
        {STEPS.map(({ id, title, text, picture }) => (
          <li key={id} id={id}>
            <h3>{title}</h3>
            <p>{text}</p>
            <div className="story__picture" inert aria-hidden="true">{picture}</div>
          </li>
        ))}
      </ol>
    </div>
  );
};

export default HireStory;
