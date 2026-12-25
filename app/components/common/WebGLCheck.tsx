'use client';

import { Component, type ReactNode, useEffect, useState } from 'react';
import { PROJECTS, WORK_TIMELINE } from '@constants';
import Footer from '../footer';

export function useWebGLSupport() {
  const [supported, setSupported] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      setSupported(!!gl);
    } catch (error) {
      console.error('WebGL 2 초기화 실패', error);
      setSupported(false);
    }
  }, []);
  return supported;
}

export function Intro({ visible = true }: { visible?: boolean }) {
  return (
    <header className={`intro pointer-events-none absolute inset-x-0 z-10 text-center transition-opacity duration-300 ${visible ? "" : "opacity-0"}`}>
      <h1 className="font-serif leading-none">Hi, I am Gikri.</h1>
      <p className="mt-3 text-lg tracking-wide sm:text-2xl">Frontend Engineer</p>
    </header>
  );
}

export function PortfolioList({ onStart }: { onStart?: () => void }) {
  return (
    <main className="min-h-dvh bg-[#083e62] px-6 py-12 text-white">
      <div className="mx-auto max-w-3xl space-y-12">
        <header>
          <h1 className="font-serif text-6xl sm:text-8xl">Hi, I am Gikri.</h1>
          <p className="mt-2 text-xl">Frontend Engineer</p>
          {onStart && <button className="mt-5 min-h-11 underline underline-offset-4" onClick={onStart}>3D로 보기</button>}
        </header>
        <Footer />
        <section>
          <h2 className="font-serif text-4xl">Work and Education</h2>
          {WORK_TIMELINE.map(({ year, title, subtitle }) => (
            <p key={year + title} className="mt-4 grid grid-cols-[4.5ch_1fr] items-baseline gap-x-4">
              <span>{year}</span>
              <span>{title} · {subtitle}</span>
            </p>
          ))}
        </section>
        <section>
          <h2 className="font-serif text-4xl">Projects</h2>
          {PROJECTS.map(({ title, category, subtext, stack }) => (
            <article key={title} className="mt-7 border-t border-white/20 pt-5">
              <h3 className="text-xl font-semibold">{title} <span className="ml-2 text-sm font-normal">{category}</span></h3>
              <p className="mt-2 break-keep leading-relaxed">{subtext}</p>
              <p className="mt-2 text-sm text-amber-200">{stack}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}

export class SceneBoundary extends Component<{ children: ReactNode; onFailure?: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error) {
    console.error('3D 장면 로딩 실패', error);
    this.props.onFailure?.();
  }
  render() {
    if (this.state.failed) return this.props.onFailure ? null : <PortfolioList />;
    return this.props.children;
  }
}
