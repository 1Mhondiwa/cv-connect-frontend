import { useEffect, useState } from 'react';
import api from '../../lib/api';

const SLOW_AFTER = 2500;
const RETRY_AFTER = 5000;

// The free server sleeps when nobody uses it. This wakes it as soon as someone
// opens the site, and explains the wait if there is one.
const ServerStatus = () => {
  const [isWaking, setIsWaking] = useState(false);

  useEffect(() => {
    let retry;
    let isDone = false;
    const slow = setTimeout(() => setIsWaking(true), SLOW_AFTER);
    const check = async () => {
      try {
        await api.get('/health');
        clearTimeout(slow);
        if (!isDone) setIsWaking(false);
      } catch {
        if (!isDone) retry = setTimeout(check, RETRY_AFTER);
      }
    };
    check();
    return () => {
      isDone = true;
      clearTimeout(slow);
      clearTimeout(retry);
    };
  }, []);

  return (
    <div role="status">
      {isWaking && (
        <div className="ui-waking">
          <span className="spinner-border spinner-border-sm" aria-hidden="true" />
          The server is waking up. The first visit can take about a minute.
        </div>
      )}
    </div>
  );
};

export default ServerStatus;
