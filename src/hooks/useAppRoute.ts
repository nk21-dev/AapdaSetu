import { useCallback, useEffect, useState } from 'react';

export type AppRoute = '/' | '/dashboard';

function normalizeRoute(pathname: string): AppRoute {
  return pathname.startsWith('/dashboard') ? '/dashboard' : '/';
}

/**
 * Lightweight native History API router supporting `/` and `/dashboard` with query params.
 */
export function useAppRoute() {
  const [route, setRoute] = useState<AppRoute>(() => normalizeRoute(window.location.pathname));
  const [search, setSearch] = useState<string>(() => window.location.search);

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
      setSearch(window.location.search);
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((target: AppRoute | `${AppRoute}?${string}`) => {
    const [pathnamePart, queryPart] = target.split('?');
    const nextRoute = normalizeRoute(pathnamePart ?? '/');
    const nextSearch = queryPart ? `?${queryPart}` : '';
    const fullTarget = `${nextRoute}${nextSearch}`;

    if (`${window.location.pathname}${window.location.search}` !== fullTarget) {
      window.history.pushState(null, '', fullTarget);
    }
    setRoute(nextRoute);
    setSearch(nextSearch);
    window.scrollTo(0, 0);
  }, []);

  return { route, search, navigate };
}
