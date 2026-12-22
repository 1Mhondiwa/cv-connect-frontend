import { Card, EmptyState, QueryView } from '../../components/ui';
import { fullName } from '../../lib/format';
import { useApi } from '../../lib/queries';
import ContractCard from './ContractCard';

// The people a company has hired
const HiredPanel = () => (
  <Card>
    <QueryView
      query={useApi('/associate/hired-freelancers')}
      select={(data) => data.hired_freelancers}
      empty={<EmptyState icon="briefcase" title="Nobody hired yet">Open a request to see who we recommend.</EmptyState>}
    >
      {(contracts) => (
        <div className="ui-grid">
          {contracts.map((contract) => (
            <ContractCard key={contract.hire_id} contract={contract} person={{ name: fullName(contract), email: contract.freelancer_email, picture: contract.profile_picture_url }} />
          ))}
        </div>
      )}
    </QueryView>
  </Card>
);

export default HiredPanel;
