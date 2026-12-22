import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Avatar, Button, Card, Details, Field, Modal, QueryView, StatusBadge, Tags, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { errorMessage, fileUrl, formatDate, formatRate, fullName, plural } from '../../lib/format';
import { refresh, useApi } from '../../lib/queries';

const StaffNotes = ({ freelancer }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const [notes, setNotes] = useState(freelancer.admin_notes || '');
  const [isSaving, setIsSaving] = useState(false);

  const save = async (request, message) => {
    setIsSaving(true);
    try {
      await request();
      await refresh(client, '/admin/freelancers', `/admin/freelancers/${freelancer.freelancer_id}/profile`);
      notify(message);
    } catch (error) {
      notify(errorMessage(error), 'bad');
    } finally {
      setIsSaving(false);
    }
  };
  const path = `/admin/freelancers/${freelancer.freelancer_id}`;

  return (
    <Card title="Internal notes" subtitle="Only staff can see these.">
      <Field label="Notes" rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} />
      <div className="ui-item__actions mt-3">
        <Button size="sm" loading={isSaving} onClick={() => save(() => api.put(`${path}/notes`, { notes }), 'Notes saved.')}>Save notes</Button>
        {!freelancer.is_approved && <Button size="sm" variant="outline" icon="check-lg" disabled={isSaving} onClick={() => save(() => api.put(`${path}/approve`, {}), 'Freelancer approved.')}>Approve profile</Button>}
      </div>
    </Card>
  );
};

// A freelancer's full profile, as staff see it
const FreelancerModal = ({ freelancerId, onClose }) => {
  const profile = useApi(`/admin/freelancers/${freelancerId}/profile`);
  return (
    <Modal title="Freelancer profile" size="lg" onClose={onClose}>
      <QueryView query={profile} select={(data) => data.freelancer}>
        {(person) => {
          const { work_experience: jobs = [], education = [] } = person.cv?.parsed_data || {};
          return (
            <div className="ui-stack">
              <div className="ui-item__top">
                <div className="ui-person">
                  <Avatar name={fullName(person)} src={person.profile_picture_url} size={64} />
                  <div><h3>{fullName(person)}</h3><p>{person.headline}</p></div>
                </div>
                <StatusBadge status={person.availability_status} />
              </div>
              <Details
                items={[
                  ['Email', person.email], ['Phone', person.phone], ['Location', person.address],
                  ['Experience', plural(person.years_experience || 0, 'year')], ['Rate', formatRate(person.hourly_rate)],
                  ['Finished here', plural(person.completed_jobs?.length || 0, 'project')], ['Joined', formatDate(person.created_at)],
                  ['CV', person.cv && <a key="cv" href={fileUrl(`/cv/${person.cv.stored_filename}`)} target="_blank" rel="noopener noreferrer">{person.cv.original_filename}</a>],
                ]}
              />
              {person.summary && <p className="mb-0">{person.summary}</p>}
              <Tags items={person.skills.map((skill) => skill.skill_name)} label="Skills" />
              {jobs.length > 0 && (
                <ul className="ui-list" aria-label="Work experience">
                  {jobs.map((job) => <li key={job.id || job.title}><div><h3>{job.title}</h3><p>{[job.company, [job.start_date, job.end_date].filter(Boolean).join(' – ')].filter(Boolean).join(' · ')}</p></div></li>)}
                </ul>
              )}
              {Array.isArray(education) && education.length > 0 && (
                <ul className="ui-list" aria-label="Education">
                  {education.map((item) => <li key={item.id || item.degree}><div><h3>{item.degree}</h3><p>{[item.institution, item.year].filter(Boolean).join(' · ')}</p></div></li>)}
                </ul>
              )}
              <StaffNotes key={person.updated_at} freelancer={person} />
            </div>
          );
        }}
      </QueryView>
    </Modal>
  );
};

export default FreelancerModal;
