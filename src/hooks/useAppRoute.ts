import { useCallback, useEffect, useState } from 'react';

export type AppRoute = '/' | '/dashboard';

function normalizeRoute(pathname: string): AppRoute {
  return pathname.startsWith('/dashboard') ? '/dashboard' : '/';
}

/**
 * Lightweight native History API router for `/` and `/dashboard`.
 */
export function useAppRoute() {
  const [route, setRoute] = useState<AppRoute>(() => normalizeRoute(window.location.pathname));

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizeRoute(window.location.pathname));
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    if (window.location.pathname !== nextRoute) {
      window.history.pushState(null, '', nextRoute);
    }
    setRoute(nextRoute);
    window.scrollTo(0, 0);
  }, []);

  return { route, navigate };
}
