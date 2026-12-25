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
import ScrollWrapper from './ScrollWrapper';
import Hero from '../hero';
import Experience from '../experience';
import Gallery from '../experience/gallery';
import { ProjectNavigation } from '../experience/projects';
import { WORK_TIMELINE } from '@constants';
import { Intro } from "./WebGLCheck";

useGLTF.setDecoderPath("/draco/");

export default function Scene({ onList }: { onList: () => void }) {
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const [portalsReady, setPortalsReady] = useState(false);
  const [covered, setCovered] = useState(false);
  const onPortalsReady = useCallback(() => setPortalsReady(true), []);
  const backgroundColor = useThemeStore(state => state.theme.color);
  const portal = usePortalStore(state => state.activePortalId);
  const openPortal = usePortalStore(state => state.setActivePortal);
  const atTop = useScrollStore(state => state.scrollProgress === 0);
  const atEnd = useScrollStore(state => state.scrollProgress === 1);
  const setProgress = useScrollStore(state => state.setScrollProgress);

  const loading = !ready || (atEnd && !portalsReady);
  useEffect(() => () => {
    usePortalStore.getState().setActivePortal(null);
    useScrollStore.getState().setScrollProgress(0);
  }, []);

  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(onList, 20000);
    return () => window.clearTimeout(timer);
  }, [loading, onList]);

  return (
    <main>
      <div className="portfolio relative isolate overflow-hidden" style={{ backgroundColor }}>
        <Canvas className="base-canvas" frameloop={covered ? "never" : "always"} dpr={[1, 1.5]}>
          <Suspense fallback={null}>
            <ambientLight intensity={0.5} />
            <ScrollControls pages={4} damping={0.25} style={{ zIndex: 1 }}>
              <ScrollWrapper>
                <Hero />
                <Experience onReady={onPortalsReady} />
              </ScrollWrapper>
              <Preloader onReady={onReady} onLost={onList} />
            </ScrollControls>
          </Suspense>
        </Canvas>
        {!portal && <>
          <button onClick={onList} className="absolute left-4 top-4 z-10 min-h-11 px-3 text-sm hover:underline sm:left-6 sm:top-6">목록 보기</button>
          <ThemeSwitcher />
          <Intro visible={atTop} />
          {atEnd && portalsReady && <>
            <nav className="gallery-nav absolute inset-x-0 z-10 flex justify-center gap-12" aria-label="포트폴리오">
              <button onClick={() => openPortal('work')}>경력</button>
              <button onClick={() => openPortal('projects')}>프로젝트</button>
            </nav>
            <div className="contacts absolute inset-x-4 z-10"><Footer /></div>
            <button className="gallery-link" aria-label="3D 갤러리"
              onClick={() => window.scrollTo({ top: window.innerHeight, behavior: "smooth" })}>3D 갤러리 ↓</button>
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
            <WorkSummary />
          </div>
        )}
        {portal === "projects" && <ProjectNavigation />}
        {loading ? <ProgressLoader /> : <ScrollHint />}
      </div>
      {!portal && atEnd && portalsReady && <Gallery onCover={setCovered} />}
    </main>
  );
}


function WorkSummary() {
  const index = useScrollStore(state => Math.round(state.scrollProgress * (WORK_TIMELINE.length - 1)));
  const point = WORK_TIMELINE[index];
  return (
    <div className="sr-only" aria-live="polite">
      <span>{point.year}</span><span>{point.title}</span><span>{point.subtitle}</span>
    </div>
  );
}
