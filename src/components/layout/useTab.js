import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

// Keeps the open tab in the address, so Back, Refresh and shared links work.
const useTab = (sections) => {
  const [params, setParams] = useSearchParams();
  const ids = sections.flatMap((section) => section.items.map((item) => item.id));
  const wanted = params.get('tab');
  const select = useCallback((id) => setParams({ tab: id }), [setParams]);
  return [ids.includes(wanted) ? wanted : ids[0], select];
};

export default useTab;
