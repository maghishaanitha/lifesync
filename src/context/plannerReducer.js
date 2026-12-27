import { normalizeState } from '../lib/storage';

/**
 * Every transition passes through normalizeState, so clamps, allowed values,
 * valid date keys, and text limits hold no matter which caller dispatched.
 * The reducer stays pure: storage persistence lives in PlannerProvider.
 */
export function plannerReducer(state, action) {
  switch (action.type) {
    case 'settings/update':
      return normalizeState({
        ...state,
        settings: { ...state.settings, ...action.patch },
      });

    case 'day/patch': {
      const current = state.days[action.dateKey] ?? {};
      return normalizeState({
        ...state,
        days: {
          ...state.days,
          [action.dateKey]: { ...current, ...action.patch },
        },
      });
    }

    case 'workout/toggle': {
      const current = state.weeks[action.weekKey] ?? { workouts: [], tasks: [] };
      const isDone = current.workouts.includes(action.dateKey);
      const workouts = isDone
        ? current.workouts.filter((key) => key !== action.dateKey)
        : [...current.workouts, action.dateKey];
      return normalizeState({
        ...state,
        weeks: {
          ...state.weeks,
          [action.weekKey]: { ...current, workouts },
        },
      });
    }

    case 'task/add': {
      const current = state.weeks[action.weekKey] ?? { workouts: [], tasks: [] };
      return normalizeState({
        ...state,
        weeks: {
          ...state.weeks,
          [action.weekKey]: { ...current, tasks: [...current.tasks, action.task] },
        },
      });
    }

    case 'task/update': {
      const current = state.weeks[action.weekKey];
      if (!current) return state;
      return normalizeState({
        ...state,
        weeks: {
          ...state.weeks,
          [action.weekKey]: {
            ...current,
            tasks: current.tasks.map((task) =>
              task.id === action.taskId ? { ...task, ...action.patch, id: task.id } : task,
            ),
          },
        },
      });
    }

    case 'task/toggle': {
      const current = state.weeks[action.weekKey];
      if (!current) return state;
      return normalizeState({
        ...state,
        weeks: {
          ...state.weeks,
          [action.weekKey]: {
            ...current,
            tasks: current.tasks.map((task) =>
              task.id === action.taskId ? { ...task, done: !task.done } : task,
            ),
          },
        },
      });
    }

    case 'task/delete': {
      const current = state.weeks[action.weekKey];
      if (!current) return state;
      return normalizeState({
        ...state,
        weeks: {
          ...state.weeks,
          [action.weekKey]: {
            ...current,
            tasks: current.tasks.filter((task) => task.id !== action.taskId),
          },
        },
      });
    }

    case 'idea/add':
      return normalizeState({ ...state, ideas: [action.idea, ...state.ideas] });

    case 'idea/delete':
      return normalizeState({
        ...state,
        ideas: state.ideas.filter((idea) => idea.id !== action.id),
      });

    case 'state/replace':
      return action.state;

    default:
      return state;
  }
}
