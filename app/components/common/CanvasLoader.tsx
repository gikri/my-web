'use client';

import { ScrollControls, useGLTF } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useState } from "react";
import { usePortalStore, useScrollStore, useThemeStore } from "@stores";
import Footer from "../footer";
import Preloader from "./Preloader";
import ProgressLoader from "./ProgressLoader";
import { ScrollHint } from "./ScrollHint";
import ThemeSwitcher from "./ThemeSwitcher";
import { PortfolioList, SceneBoundary, useWebGLSupport } from "./WebGLCheck";

useGLTF.setDecoderPath("/draco/");

function Intro({ visible = true }: { visible?: boolean }) {
  return (
    <header className={`intro pointer-events-none absolute inset-x-0 z-10 text-center transition-opacity duration-300 ${visible ? "" : "opacity-0"}`}>
      <h1 className="font-serif leading-none">Hi, I am Gikri.</h1>
      <p className="mt-3 text-lg tracking-wide sm:text-2xl">Frontend Engineer</p>
    </header>
  );
}

function Scene({ children, onList }: { children: React.ReactNode; onList: () => void }) {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const backgroundColor = useThemeStore(state => state.theme.color);
  const portal = usePortalStore(state => state.activePortalId);
  const openPortal = usePortalStore(state => state.setActivePortal);
  const atTop = useScrollStore(state => state.scrollProgress === 0);
  const atEnd = useScrollStore(state => state.scrollProgress === 1);
  const setProgress = useScrollStore(state => state.setScrollProgress);

  useEffect(() => {
    if (ready) return;
    const timer = window.setTimeout(onList, 20000);
    return () => window.clearTimeout(timer);
  }, [ready, onList]);

  return (
    <main className="portfolio relative isolate overflow-hidden" style={{ backgroundColor }}>
      <Canvas className="base-canvas" dpr={[1, 1.5]}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.5} />
          <ScrollControls pages={4} damping={0.25} style={{ zIndex: 1 }}>
            {children}
            <Preloader onReady={onReady} onLost={onList} />
          </ScrollControls>
        </Suspense>
      </Canvas>
      {!portal && <>
        <button onClick={onList} className="absolute left-4 top-4 z-10 min-h-11 px-3 text-sm hover:underline sm:left-6 sm:top-6">목록 보기</button>
        <ThemeSwitcher />
        <Intro visible={atTop} />
        {atEnd && <>
          <nav className="gallery-nav absolute inset-x-0 z-10 flex justify-center gap-12" aria-label="포트폴리오">
            <button onClick={() => openPortal('work')}>경력</button>
            <button onClick={() => openPortal('projects')}>프로젝트</button>
          </nav>
          <div className="contacts absolute inset-x-4 z-10"><Footer /></div>
        </>}
      </>}
      {portal === "work" && (
        <div tabIndex={0} role="region" aria-label="경력 스크롤"
          className="absolute inset-0 z-[2] overflow-y-auto overscroll-contain"
          onScroll={({ currentTarget: el }) => {
            const range = el.scrollHeight - el.clientHeight;
            setProgress(range > 0 ? Math.min(1, Math.max(0, el.scrollTop / range)) : 0);
          }}>
          <div className="h-[300%]" />
        </div>
      )}
      {ready ? <ScrollHint /> : <ProgressLoader />}
    </main>
  );
}

export default function CanvasLoader({ children }: { children: React.ReactNode }) {
  const supported = useWebGLSupport();
  const [list, setList] = useState<boolean | null>(null);
  const showList = useCallback(() => setList(true), []);
  useEffect(() => {
    if (list) {
      usePortalStore.getState().setActivePortal(null);
      useScrollStore.getState().setScrollProgress(0);
    }
  }, [list]);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setList(preference.matches);
    sync();
    preference.addEventListener?.('change', sync);
    return () => preference.removeEventListener?.('change', sync);
  }, []);
  if (supported === null || list === null) return (
    <main className="portfolio relative text-center">
      <Intro />
      <noscript><div className="contacts absolute inset-x-4 z-10"><Footer /></div></noscript>
    </main>
  );
  if (!supported || list) return <PortfolioList onStart={supported ? () => setList(false) : undefined} />;
  return <SceneBoundary><Scene onList={showList}>{children}</Scene></SceneBoundary>;
}
