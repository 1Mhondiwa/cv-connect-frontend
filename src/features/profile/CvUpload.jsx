import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Card } from '../../components/ui';
import api from '../../lib/api';
import { MAX_MEGABYTES, sizeProblem, toFormData } from '../../lib/files';
import { errorMessage, fileUrl, formatDate, fullName } from '../../lib/format';
import { refresh } from '../../lib/queries';
import { createCv } from './createCv';

const ACCEPTED = '.pdf,.doc,.docx,.txt';

// Takes a CV by click or by drop. The API reads skills, jobs and education from it.
const CvUpload = ({ profile }) => {
  const { cv } = profile;
  const client = useQueryClient();
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [isOver, setIsOver] = useState(false);

  const upload = async (file) => {
    if (!file || status === 'uploading') return;
    setError('');
    if (!ACCEPTED.split(',').some((ending) => file.name.toLowerCase().endsWith(ending))) {
      setError('Please choose a PDF, Word or text file.');
      return;
    }
    const problem = sizeProblem(file);
    if (problem) {
      setError(problem);
      return;
    }
    setStatus('uploading');
    try {
      await api.post('/freelancer/cv/upload', toFormData({ cv: file }));
      await refresh(client, '/freelancer/profile', '/freelancer/activity');
      setStatus('done');
    } catch (failure) {
      setError(errorMessage(failure, 'Your CV was not uploaded. Please try again.'));
      setStatus('idle');
    }
  };

  const uploadProfile = async () => {
    const pdf = await createCv(profile);
    upload(new File([pdf.output('blob')], `${fullName(profile)} CV.pdf`, { type: 'application/pdf' }));
  };

  return (
    <Card title="CV" subtitle="Upload it once and we fill in your skills, jobs and education.">
      <div className="ui-stack">
        {cv && (
          <p className="ui-item__text">
            Current: <a href={fileUrl(`/cv/${cv.stored_filename}`)} target="_blank" rel="noopener noreferrer">{cv.original_filename}</a>, uploaded {formatDate(cv.upload_date)}
          </p>
        )}
        <label
          className={`ui-drop ui-file ${isOver ? 'is-over' : ''}`}
          onDragOver={(event) => {
            event.preventDefault();
            setIsOver(true);
          }}
          onDragLeave={() => setIsOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsOver(false);
            upload(event.dataTransfer.files[0]);
          }}
        >
          <i className="bi bi-cloud-arrow-up" aria-hidden="true" />
          <strong>{status === 'uploading' ? 'Reading your CV…' : cv ? 'Replace your CV' : 'Upload your CV'}</strong>
          <span>PDF, Word or text, up to {MAX_MEGABYTES} MB</span>
          <input
            type="file" accept={ACCEPTED} disabled={status === 'uploading'}
            onChange={(event) => {
              upload(event.target.files[0]);
              event.target.value = '';
            }}
          />
        </label>
        <div className="ui-item__actions">
          <Button size="sm" variant="quiet" icon="download" onClick={async () => (await createCv(profile)).save()}>Download my profile as a CV</Button>
          {!cv && <Button size="sm" variant="outline" icon="magic" disabled={status === 'uploading'} onClick={uploadProfile}>No CV? Use my profile</Button>}
        </div>
        {status === 'done' && <Alert tone="good">Your CV was uploaded. Please check the details we read from it.</Alert>}
        <Alert>{error}</Alert>
      </div>
    </Card>
  );
};

export default CvUpload;
