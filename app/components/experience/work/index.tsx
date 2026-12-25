import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { CatmullRomCurve3, MathUtils, Vector3 } from "three";
import { WORK_TIMELINE } from "@constants";
import { AnimeClassRoom } from "../../models/AnimeClassRoom";

const path = new CatmullRomCurve3(WORK_TIMELINE.map(({ point }) => new Vector3(...point)));
const last = WORK_TIMELINE.length - 1;
const segments = 48;
const trail = path.getPoints(last * segments);

export default function Work({ index }: { index: number }) {
  const cursor = useRef(0);
  useFrame(({ camera, size, invalidate }, dt) => {
    const step = MathUtils.damp(cursor.current, index, 7, Math.min(dt, 0.05));
    cursor.current = step;
    path.getPoint(step / last, camera.position);
    camera.position.z += 5;
    if (size.width / size.height <= 0.95) camera.position.y -= 0.65;
    else camera.position.x += Math.cos(Math.PI * step) * 0.38 * size.width / size.height;
    camera.rotation.set(0, 0, 0);
    if (Math.abs(index - step) > 0.001) invalidate();
  });
  return <>
    <AnimeClassRoom scale={2} position={[-5, -6, -16]} rotation={[0, 0.25, 0]} />
    <Line points={trail} dashed dashSize={0.085} gapSize={0.08} color="white" />
    {index > 0 && <Line points={trail.slice(0, index * segments + 1)} lineWidth={2} color="white" />}
    {WORK_TIMELINE.map(({ year, point }, i) => (
      <mesh key={year} position={point} scale={i === index ? 0.13 : 0.07}>
        <boxGeometry />
        <meshBasicMaterial wireframe color={i === index ? "#ffda9f" : "white"} />
      </mesh>
    ))}
  </>;
}

export function Timeline({ index, onChange }: { index: number; onChange: (step: number) => void }) {
  const scroll = useRef<HTMLDivElement>(null);
  const point = WORK_TIMELINE[index];
  return (
    <section className="career">
      <div ref={scroll} className="timeline" tabIndex={0} role="region" aria-label="경력 스크롤"
        onScroll={({ currentTarget: el }) => {
          const step = Math.round(el.scrollTop / Math.max(1, el.clientHeight));
          onChange(Math.min(last, Math.max(0, step)));
        }}>
        {WORK_TIMELINE.map(p => <div key={p.year} />)}
      </div>
      <div className={index % 2 ? "story left" : "story"} key={point.year} aria-live="polite">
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
