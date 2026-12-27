import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import { STORAGE_KEY } from '../lib/constants';
import { createEmptyState, loadState, makeId, saveState } from '../lib/storage';
import { plannerReducer } from './plannerReducer';

const PlannerContext = createContext(null);

export function PlannerProvider({ children }) {
  const [initialLoad] = useState(() => loadState());
  const [state, dispatch] = useReducer(plannerReducer, initialLoad.state);
  const [issue, setIssue] = useState(() => {
    if (initialLoad.status === 'corrupt') return 'corrupt';
    if (initialLoad.status === 'unavailable') return 'unavailable';
    return null;
  });
  const lastSerializedRef = useRef(
    initialLoad.status === 'ok' ? JSON.stringify(initialLoad.state) : null,
  );

  // Save every change. A blocked or full storage surfaces as a visible notice.
  // Storage is the external system here; the notice is queued after the effect
  // so reporting a failure never triggers a cascading synchronous render.
  useEffect(() => {
    let serialized;
    try {
      serialized = JSON.stringify(state);
    } catch {
      queueMicrotask(() =>
        setIssue((current) => (current === 'unavailable' ? current : 'write')),
      );
      return;
    }
    if (serialized === lastSerializedRef.current) return;

    if (saveState(state)) {
      lastSerializedRef.current = serialized;
      queueMicrotask(() =>
        setIssue((current) =>
          current === 'write' || current === 'unavailable' ? null : current,
        ),
      );
    } else {
      queueMicrotask(() =>
        setIssue((current) =>
          current === 'unavailable' || current === 'corrupt' ? current : 'write',
        ),
      );
    }
  }, [state]);

  // Keep two open tabs in step. The storage event only fires in other tabs.
  useEffect(() => {
    function handleStorage(event) {
      if (event.storageArea && event.storageArea !== window.localStorage) return;
      if (event.key !== null && event.key !== STORAGE_KEY) return;

      if (event.key === null) {
        const empty = createEmptyState();
        lastSerializedRef.current = JSON.stringify(empty);
        dispatch({ type: 'state/replace', state: empty });
        return;
      }

      const next = loadState();
      if (next.status === 'corrupt') {
        setIssue('corrupt');
        return;
      }
      lastSerializedRef.current = JSON.stringify(next.state);
      dispatch({ type: 'state/replace', state: next.state });
    }

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const dismissIssue = useCallback(() => setIssue(null), []);

  const updateSettings = useCallback(
    (patch) => dispatch({ type: 'settings/update', patch }),
    [],
  );
  const updateDay = useCallback(
    (dateKey, patch) => dispatch({ type: 'day/patch', dateKey, patch }),
    [],
  );
  const toggleWorkout = useCallback(
    (weekKey, dateKey) => dispatch({ type: 'workout/toggle', weekKey, dateKey }),
    [],
  );
  const addTask = useCallback(
    ({ weekKey, dayKey, title, time }) =>
      dispatch({
        type: 'task/add',
        weekKey,
        task: {
          id: makeId('task'),
          day: dayKey,
          title,
          time: time || '',
          done: false,
          createdAt: new Date().toISOString(),
        },
      }),
    [],
  );
  const updateTask = useCallback(
    (weekKey, taskId, patch) => dispatch({ type: 'task/update', weekKey, taskId, patch }),
    [],
  );
  const toggleTask = useCallback(
    (weekKey, taskId) => dispatch({ type: 'task/toggle', weekKey, taskId }),
    [],
  );
  const deleteTask = useCallback(
    (weekKey, taskId) => dispatch({ type: 'task/delete', weekKey, taskId }),
    [],
  );
  const addIdea = useCallback(
    ({ title, body }) =>
      dispatch({
        type: 'idea/add',
        idea: {
          id: makeId('idea'),
          title: title || '',
          body,
          createdAt: new Date().toISOString(),
        },
      }),
    [],
  );
  const deleteIdea = useCallback((id) => dispatch({ type: 'idea/delete', id }), []);

  const value = useMemo(
    () => ({
      state,
      issue,
      dismissIssue,
      updateSettings,
      updateDay,
      toggleWorkout,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      addIdea,
      deleteIdea,
    }),
    [
      state,
      issue,
      dismissIssue,
      updateSettings,
      updateDay,
      toggleWorkout,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      addIdea,
      deleteIdea,
    ],
  );

  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}

export function usePlanner() {
  const context = useContext(PlannerContext);
  if (!context) throw new Error('usePlanner must be used inside PlannerProvider');
  return context;
}
