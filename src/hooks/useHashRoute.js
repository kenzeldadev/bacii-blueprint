import { useCallback, useEffect, useState } from 'react';

function parseHash(hash) {
  const cleaned = hash.replace(/^#/, '') || '/';
  const parts = cleaned.split('/').filter(Boolean);

  if (parts[0] === 'subject' && parts[1]) {
    const subjectId = decodeURIComponent(parts[1]);
    return { screen: 'subject', subjectId };
  }

  return { screen: 'home' };
}

export function useHashRoute() {
  const [route, setRoute] = useState(() =>
    typeof window !== 'undefined' ? parseHash(window.location.hash) : { screen: 'home' }
  );

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((path) => {
    const targetHash = path.startsWith('#') ? path : `#${path.startsWith('/') ? path : `/${path}`}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setRoute(parseHash(targetHash));
    }
  }, []);

  const goHome = useCallback(() => navigate('/'), [navigate]);
  const goToSubject = useCallback(
    (subjectId) => navigate(`/subject/${encodeURIComponent(subjectId)}`),
    [navigate]
  );
  return { route, navigate, goHome, goToSubject };
}
