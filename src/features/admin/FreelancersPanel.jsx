import { useState } from 'react';
import { Avatar, Button, Card, DataTable, EmptyState, Field, QueryView, StatusBadge } from '../../components/ui';
import { formatRate, fullName, plural } from '../../lib/format';
import { useApi } from '../../lib/queries';
import FreelancerModal from '../profile/FreelancerModal';

const FreelancersPanel = () => {
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState(null);
  const words = search.toLowerCase().trim();
  const matches = (person) => [fullName(person), person.headline, person.email, ...person.skills.map((skill) => skill.skill_name)].join(' ').toLowerCase().includes(words);

  const columns = [
    { header: 'Name', cell: (row) => <div className="ui-person"><Avatar name={fullName(row)} src={row.profile_picture_url} /><div><h3>{fullName(row)}</h3><p>{row.headline}</p></div></div> },
    { header: 'Experience', cell: (row) => plural(row.years_experience || 0, 'year') },
    { header: 'Rate', cell: (row) => formatRate(row.hourly_rate) },
    { header: 'Availability', cell: (row) => <StatusBadge status={row.availability_status} /> },
    { header: 'Profile', cell: (row) => <StatusBadge status={row.is_approved ? 'approved' : 'pending'} /> },
    { header: 'Action', cell: (row) => <Button size="sm" variant="outline" onClick={() => setOpenId(row.freelancer_id)}>View</Button> },
  ];

  return (
    <Card actions={<Field label="Search" type="search" placeholder="Name or skill" value={search} onChange={(event) => setSearch(event.target.value)} />}>
      <QueryView query={useApi('/admin/freelancers')} select={(data) => data.freelancers.filter(matches)} empty={<EmptyState icon="people" title="No freelancers found" />}>
        {(rows) => <DataTable caption="Freelancers" columns={columns} rows={rows} rowKey="freelancer_id" />}
      </QueryView>
      {openId && <FreelancerModal freelancerId={openId} onClose={() => setOpenId(null)} />}
    </Card>
  );
};

export default FreelancersPanel;
