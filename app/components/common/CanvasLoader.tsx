'use client';

import { useGLTF } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { usePortalStore, useScrollStore, useThemeStore } from "@stores";
import Experience from "../experience";
import Projects, { ProjectMenu } from "../experience/projects";
import Work, { Timeline } from "../experience/work";
import Hero from "../hero";
import Preloader from "./Preloader";
import ProgressLoader from "./ProgressLoader";
import ScrollWrapper from "./ScrollWrapper";
import ThemeSwitcher from "./ThemeSwitcher";
import { Intro } from "./WebGLCheck";

useGLTF.setDecoderPath("/draco/");

export default function Scene({ onList }: { onList: () => void }) {
  const portal = usePortalStore(state => state.activePortalId);
  const setPortal = usePortalStore(state => state.setActivePortal);
  const dark = useThemeStore(state => state.theme.type === 'dark');
  const [loaded, setLoaded] = useState<string>();
  const [index, setIndex] = useState(0);
  const current = portal ?? "sky";
  const ready = current === loaded;
  const onReady = useCallback(() => setLoaded(current), [current]);
  const scroll = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const gallery = useScrollStore(state => state.scrollProgress > 0.76);

  useEffect(() => {
    if (ready) return;
    const timer = window.setTimeout(onList, 20000);
    return () => window.clearTimeout(timer);
  }, [ready, onList]);

  useEffect(() => {
    if (!portal) return;
    close.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPortal(null);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      setIndex(0);
      scroll.current?.focus({ preventScroll: true });
    };
  }, [portal, setPortal]);

  useEffect(() => () => {
    usePortalStore.getState().setActivePortal(null);
    useScrollStore.getState().setScrollProgress(0);
  }, []);

  const goTo = (end: boolean) => {
    const el = scroll.current;
    el?.scrollTo({ top: end ? el.scrollHeight : 0, behavior: "smooth" });
  };

  return (
    <main className={`portfolio ${dark ? "night" : ""} ${current} ${gallery ? "at-end" : ""}`}>
      <Canvas className="base-canvas" frameloop="demand" dpr={[1, 1.5]}
        camera={{ position: [0, 0, 7], fov: 42, near: 0.04, far: 150 }}>
        <Suspense key={current} fallback={null}>
          {portal === 'work' ? <Work index={index} /> :
            portal === 'projects' ? <Projects index={index} /> : <Hero />}
          <Preloader onReady={onReady} onLost={onList} />
        </Suspense>
      </Canvas>
      <ScrollWrapper ref={scroll} hidden={!!portal} onEnter={() => goTo(true)} />
      {!portal ? <>
        <nav className="site-tools" aria-label="화면 설정">
          <button className="list-link" onClick={onList}>목록 보기</button>
          <ThemeSwitcher />
        </nav>
        <Intro />
        {gallery ? <Experience onBack={() => goTo(false)} /> :
          ready && <button className="scroll-hint" onClick={() => goTo(true)}>공간 둘러보기<span aria-hidden>↓</span></button>}
      </> : <>
        <button className="close" ref={close} onClick={() => setPortal(null)} aria-label="닫기">닫기</button>
        {ready && (portal === "work" ?
          <Timeline index={index} onChange={setIndex} /> :
          <ProjectMenu index={index} onChange={setIndex} />)}
      </>}
      {!ready && <ProgressLoader />}
    </main>
  );
}
