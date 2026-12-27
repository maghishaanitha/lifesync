import { useEffect, useState } from 'react';
import { msUntilNextDay, startOfDay } from '../lib/dates';

/**
 * Today's local date at midnight. Rolls over at midnight and when the tab
 * returns to the foreground, so a planner left open overnight stays accurate.
 */
export function useToday() {
  const [today, setToday] = useState(() => startOfDay(new Date()));

  useEffect(() => {
    let timerId;

    const refresh = () => {
      const now = startOfDay(new Date());
      setToday((previous) => (previous.getTime() === now.getTime() ? previous : now));
    };

    const schedule = () => {
      timerId = window.setTimeout(() => {
        refresh();
        schedule();
      }, msUntilNextDay());
    };

    schedule();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', refresh);

    return () => {
      window.clearTimeout(timerId);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  return today;
}
