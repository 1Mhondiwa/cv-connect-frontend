import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Avatar, Button, EmptyState, Field, Modal, QueryView, StatusBadge, Tags, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { errorMessage, fullName, plural } from '../../lib/format';
import { refresh, useApi } from '../../lib/queries';

const countMatches = (person, skills) => {
  const known = new Set(person.skills.map((skill) => skill.skill_name.toLowerCase()));
  return skills.filter((skill) => known.has(skill.toLowerCase())).length;
};

// Staff choose freelancers for a request. The best skill matches come first.
const RecommendModal = ({ request, onClose }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const [search, setSearch] = useState('');
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [notes, setNotes] = useState('');
  const [chosen, setChosen] = useState([]);
  const [best, setBest] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const freelancers = useApi('/admin/freelancers');

  const people = useMemo(() => {
    const words = search.toLowerCase().trim();
    return (freelancers.data?.freelancers || [])
      .map((person) => ({ ...person, matches: countMatches(person, request.required_skills) }))
      .filter((person) => !onlyAvailable || person.availability_status === 'available')
      .filter((person) => [fullName(person), person.headline, ...person.skills.map((skill) => skill.skill_name)].join(' ').toLowerCase().includes(words))
      .sort((a, b) => b.matches - a.matches || b.years_experience - a.years_experience);
  }, [freelancers.data, request.required_skills, search, onlyAvailable]);

  const toggle = (id) => {
    setChosen((ids) => (ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id]));
    if (best === id) setBest(null);
  };

  const submit = async () => {
    setIsSaving(true);
    try {
      await api.post(`/admin/associate-requests/${request.request_id}/recommendations`, {
        freelancer_ids: chosen, admin_notes: notes, highlighted_freelancers: best ? [best] : [],
      });
      await refresh(client, '/admin/associate-requests', '/admin/stats');
      notify(`${request.company_name} can now see your recommendations.`);
      onClose();
    } catch (error) {
      notify(errorMessage(error), 'bad');
      setIsSaving(false);
    }
  };

  return (
    <Modal
      title={`Recommend people for “${request.title}”`}
      size="lg"
      onClose={onClose}
      footer={(
        <>
          <Button variant="quiet" onClick={onClose}>Cancel</Button>
          <Button icon="send" loading={isSaving} disabled={chosen.length === 0} onClick={submit}>Recommend {plural(chosen.length, 'freelancer')}</Button>
        </>
      )}
    >
      <div className="ui-stack">
        <div><p className="ui-item__text mb-2">{request.description}</p><Tags items={request.required_skills} label="Needed skills" /></div>
        <div className="ui-form">
          <Field label="Search" type="search" placeholder="Name or skill" value={search} onChange={(event) => setSearch(event.target.value)} />
          <Field label="Show" options={[['yes', 'Available now'], ['no', 'Everyone']]} value={onlyAvailable ? 'yes' : 'no'} onChange={(event) => setOnlyAvailable(event.target.value === 'yes')} />
          <Field className="is-wide" label="Why you suggest them" rows={2} value={notes} onChange={(event) => setNotes(event.target.value)} />
        </div>
        <QueryView query={freelancers} select={() => people} empty={<EmptyState icon="search" title="Nobody matches this search" />}>
          {(items) => (
            <div className="ui-grid">
              {items.map((person) => {
                const id = person.freelancer_id;
                const isChosen = chosen.includes(id);
                return (
                  <article key={id} className={`ui-item ${isChosen ? 'ui-item--featured' : ''}`}>
                    <div className="ui-item__top">
                      <div className="ui-person">
                        <Avatar name={fullName(person)} src={person.profile_picture_url} />
                        <div><h3>{fullName(person)}</h3><p>{person.headline}</p></div>
                      </div>
                      <StatusBadge status={person.availability_status} />
                    </div>
                    <Tags items={person.skills.map((skill) => skill.skill_name)} label="Skills" />
                    <p className="ui-item__meta"><span>{plural(person.years_experience || 0, 'year')}</span><span>{person.matches} of {request.required_skills.length} skills match</span></p>
                    <div className="ui-item__actions">
                      <Button size="sm" variant={isChosen ? 'primary' : 'outline'} icon={isChosen ? 'check-lg' : 'plus-lg'} aria-pressed={isChosen} onClick={() => toggle(id)}>{isChosen ? 'Chosen' : 'Choose'}</Button>
                      {isChosen && <Button size="sm" variant={best === id ? 'primary' : 'quiet'} icon="star" aria-pressed={best === id} onClick={() => setBest(best === id ? null : id)}>Best match</Button>}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </QueryView>
      </div>
    </Modal>
  );
};

export default RecommendModal;
