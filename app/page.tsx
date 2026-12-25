'use client';

import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Intro, PortfolioList, SceneBoundary, useWebGLSupport } from './components/common/WebGLCheck';

const Scene = lazy(() => import('./components/common/CanvasLoader'));

function Welcome() {
  return <div className="portfolio relative"><Intro /></div>;
}

export default function Home() {
  const supported = useWebGLSupport();
  const [list, setList] = useState<boolean | null>(null);
  const showList = useCallback(() => setList(true), []);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setList(preference.matches);
    sync();
    preference.addEventListener?.('change', sync);
    return () => preference.removeEventListener?.('change', sync);
  }, []);

  if (supported === null || list === null) return <><Welcome /><noscript><PortfolioList /></noscript></>;
  if (!supported || list) return <PortfolioList onStart={supported ? () => setList(false) : undefined} />;
  return (
    <SceneBoundary>
      <Suspense fallback={<Welcome />}>
        <Scene onList={showList} />
      </Suspense>
    </SceneBoundary>
  );
}
