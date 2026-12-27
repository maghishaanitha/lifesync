import { useEffect } from 'react';

const BASE_TITLE = 'Nova – Personal Life Planner';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${BASE_TITLE}` : BASE_TITLE;
  }, [title]);
}
