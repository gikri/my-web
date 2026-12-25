import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { MathUtils } from "three";
import { WORK_TIMELINE } from "@constants";
import { AnimeClassRoom } from "../../models/AnimeClassRoom";

export default function Work({ index }: { index: number }) {
  const cursor = useRef(0);
  useFrame(({ camera, invalidate }, dt) => {
    const step = MathUtils.damp(cursor.current, index, 5, Math.min(dt, 0.05));
    cursor.current = step;
    camera.position.set(-3 + step * 1.6, 3.25, 7 - step * 1.25);
    camera.lookAt(14, 3, -2 + step * 0.7);
    if (Math.abs(index - step) > 0.001) invalidate();
  });
  return <AnimeClassRoom />;
}

export function Timeline({ index, onChange }: { index: number; onChange: (step: number) => void }) {
  const scroll = useRef<HTMLDivElement>(null);
  const point = WORK_TIMELINE[index];
  const last = WORK_TIMELINE.length - 1;
  return (
    <section className="career">
      <div ref={scroll} className="timeline" tabIndex={0} role="region" aria-label="경력 스크롤"
        onScroll={({ currentTarget: el }) => {
          const step = Math.round(el.scrollTop / Math.max(1, el.clientHeight));
          onChange(Math.min(last, Math.max(0, step)));
        }}>
        {WORK_TIMELINE.map(p => <div key={p.year} />)}
      </div>
      <div className="story" key={point.year} aria-live="polite">
        <p>{point.year}</p>
        <h2>{point.title}</h2>
        <p>{point.subtitle}</p>
      </div>
      <nav className="years" aria-label="경력 연도">
        {WORK_TIMELINE.map((p, i) => (
          <button key={p.year} aria-current={i === index ? "step" : undefined}
            onClick={() => scroll.current?.scrollTo({ top: i * scroll.current.clientHeight, behavior: 'smooth' })}>
            {p.year}
          </button>
        ))}
      </nav>
    </section>
  );
}
