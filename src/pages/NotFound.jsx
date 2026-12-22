import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui';

const NotFound = () => (
  <main className="site-section">
    <EmptyState icon="signpost-split" title="This page does not exist" action={<Link className="ui-button ui-button--primary" to="/">Go to the home page</Link>}>
      The address may be wrong, or the page has moved.
    </EmptyState>
  </main>
);

export default NotFound;
