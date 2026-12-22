import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Avatar, Tags } from '../../components/ui';
import api from '../../lib/api';
import { MAX_MEGABYTES, sizeProblem, toFormData } from '../../lib/files';
import { errorMessage, fullName, plural } from '../../lib/format';
import { SAMPLE_CV } from './samples';

const SAMPLE = { cv: SAMPLE_CV, isSample: true, filename: 'amara-okafor-cv.pdf' };

const datesOf = (job) => [job.start_date, job.end_date].filter(Boolean).join(' – ');

const degreeOf = (entry) => [entry.degree, entry.field].filter(Boolean).join(' in ');

const SamplePage = ({ cv }) => (
  <>
    <h3><mark>{fullName(cv)}</mark></h3>
    <p><mark>{cv.headline}</mark></p>
    <h4>Experience</h4>
    {cv.work_experience.map((job) => (
      <p key={job.company}><strong><mark>{job.title}</mark></strong><br />{job.company}, {datesOf(job)}<br />{job.description}</p>
    ))}
    <h4>Skills</h4>
    <p>{cv.skills.map((skill, index) => <span key={skill.name}>{index > 0 && ', '}<mark>{skill.name}</mark></span>)}</p>
    <h4>Education</h4>
    <p>{degreeOf(cv.education[0])}, {cv.education[0].institution}, {cv.education[0].year}</p>
  </>
);

// The visitor's own file stays theirs, so its page only shows lines
const OwnPage = () => (
  <div className="reader__lines" aria-hidden="true">
    {[62, 40, 0, 88, 94, 71, 0, 90, 82, 55, 0, 76, 48].map((width, index) => <span key={index} style={{ width: `${width}%` }} />)}
  </div>
);

const MOST_SKILLS = 12;

const Result = ({ cv, isSample, seconds }) => {
  const jobs = cv.work_experience.slice(0, 2);
  const name = fullName(cv) || 'Your profile';
  return (
    <div className="ui-stack">
      <div className="ui-person">
        <Avatar name={name} size={56} />
        <div><h3>{name}</h3>{cv.headline && <p>{cv.headline}</p>}</div>
      </div>
      {cv.years_experience > 0 && <p className="reader__fact"><strong>{cv.years_experience}</strong>{cv.years_experience === 1 ? 'year' : 'years'} of experience</p>}
      <div>
        <h4>{plural(cv.skills.length, 'skill')}</h4>
        <Tags items={cv.skills.slice(0, MOST_SKILLS).map((skill) => skill.name)} label="Skills" />
        {cv.skills.length > MOST_SKILLS && <p className="reader__more">and {cv.skills.length - MOST_SKILLS} more</p>}
      </div>
      {jobs.length > 0 && (
        <div>
          <h4>{plural(cv.work_experience.length, 'job')}</h4>
          {jobs.map((job, index) => <p key={index} className="reader__job"><strong>{job.title}</strong>{[job.company, datesOf(job)].filter(Boolean).join(', ')}</p>)}
        </div>
      )}
      {cv.education.length > 0 && (
        <div>
          <h4>Education</h4>
          <p className="reader__job"><strong>{degreeOf(cv.education[0])}</strong>{[cv.education[0].institution, cv.education[0].year].filter(Boolean).join(', ')}</p>
        </div>
      )}
      {!isSample && (
        <div className="reader__own">
          <p>Read in {seconds} seconds. We kept nothing.</p>
          <Link className="ui-button ui-button--primary ui-button--sm" to="/register">Join with this CV</Link>
        </div>
      )}
    </div>
  );
};

// Shows what CV Connect reads from a CV: first from an invented one, then from
// the visitor's own, without an account.
const CvReader = () => {
  const [shown, setShown] = useState(SAMPLE);
  const [isReading, setIsReading] = useState(false);
  const [isOver, setIsOver] = useState(false);
  const [error, setError] = useState('');

  const read = async (file) => {
    if (!file || isReading) return;
    const problem = sizeProblem(file);
    setError(problem || '');
    if (problem) return;
    setIsReading(true);
    const started = performance.now();
    try {
      const { data } = await api.post('/cv/read', toFormData({ cv: file }));
      setShown({ cv: data.cv, filename: file.name, seconds: Math.max(0.1, (performance.now() - started) / 1000).toFixed(1) });
    } catch (failure) {
      setError(errorMessage(failure, 'We could not read your CV. Please try again.'));
    } finally {
      setIsReading(false);
    }
  };

  return (
    <div
      className={`reader ${isReading ? 'is-reading' : ''} ${isOver ? 'is-over' : ''}`}
      onDragOver={(event) => {
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsOver(false);
        read(event.dataTransfer.files[0]);
      }}
    >
      <div className="reader__pages">
        <section className="reader__paper" aria-label="The CV">
          <p className="reader__name"><i className="bi bi-file-earmark-text" aria-hidden="true" />{shown.filename}</p>
          {shown.isSample ? <SamplePage cv={shown.cv} /> : <OwnPage />}
        </section>
        <section className="reader__profile" aria-label="What we read from it" aria-live="polite" key={shown.filename + shown.seconds}>
          <Result {...shown} />
        </section>
      </div>
      <label className="reader__try ui-file">
        <i className="bi bi-cloud-arrow-up" aria-hidden="true" />
        <span>
          <strong>{isReading ? 'Reading your CV…' : 'Now try it with your own CV'}</strong>
          <small>PDF, Word or text, up to {MAX_MEGABYTES} MB. No account needed, and we don’t keep it.</small>
        </span>
        <input
          type="file" accept=".pdf,.doc,.docx,.txt" disabled={isReading}
          onChange={(event) => {
            read(event.target.files[0]);
            event.target.value = '';
          }}
        />
      </label>
      <div className="reader__error"><Alert>{error}</Alert></div>
    </div>
  );
};

export default CvReader;
