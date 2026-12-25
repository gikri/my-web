import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { MathUtils } from "three";
import { FOOTER_LINKS, PROJECTS } from "@constants";
import { SpaceBoi } from "../../models/SpaceBoi";

export default function Projects() {
  const invalidate = useThree(state => state.invalidate);
  const target = useRef(0);
  const orbit = useRef(0);
  useEffect(() => {
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      target.current = (event.clientX / window.innerWidth - 0.5) * 0.24;
      invalidate();
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [invalidate]);

  useFrame(({ camera, size }, dt) => {
    const angle = MathUtils.damp(orbit.current, target.current, 6, Math.min(dt, 0.05));
    orbit.current = angle;
    const radius = size.width < size.height ? 16 : 12;
    camera.position.set(Math.sin(angle) * radius, 5, Math.cos(angle) * radius);
    camera.lookAt(0, 3.6, 0);
    if (Math.abs(angle - target.current) > 0.001) invalidate();
  });
  return <><color attach="background" args={["#252533"]} /><SpaceBoi /></>;
}

const pageSize = 4;
const pages = Math.ceil(PROJECTS.length / pageSize);
const github = FOOTER_LINKS.find(link => link.name === "GitHub");
const canPreview = () => window.matchMedia("(hover: hover) and (min-width: 901px) and (min-height: 701px)").matches;

export function ProjectMenu() {
  const [page, setPage] = useState(0);
  const [active, setActive] = useState<string | null>(null);
  const turn = (delta: number) => {
    setActive(null);
    setPage(current => (current + delta + pages) % pages);
  };

  return (
    <section className="project-menu" aria-label="프로젝트">
      {github && <a className="project-profile" href={github.url} target="_blank" rel="noopener noreferrer">GitHub 프로필 ↗</a>}
      <div className="project-grid" key={page}>
        {PROJECTS.slice(page * pageSize, (page + 1) * pageSize).map(({ title, category, subtext, stack }, i) => {
          const expanded = active === title;
          return (
            <div key={title} className="project-slot">
              <button className="project-card" aria-label={title} aria-expanded={expanded}
                aria-describedby={expanded ? "project-detail" : undefined}
                onPointerEnter={e => { if (e.pointerType === "mouse" && canPreview()) setActive(title); }}
                onPointerLeave={e => { if (e.pointerType === "mouse" && canPreview()) setActive(null); }}
                onClick={e => setActive(expanded && (!e.detail || !canPreview()) ? null : title)}
                onBlur={() => setActive(current => current === title ? null : current)}>
                <span className="project-label">{String(page * pageSize + i + 1).padStart(2, "0")} / {category}</span>
                <strong>{title}</strong>
                {expanded && <span id="project-detail" className="project-detail">{subtext}<span>{stack}</span></span>}
              </button>
            </div>
          );
        })}
      </div>
      <nav aria-label="프로젝트 탐색">
        <button aria-label="이전 프로젝트" onClick={() => turn(-1)}>←</button>
        <span aria-live="polite">{page + 1} / {pages}</span>
        <button aria-label="다음 프로젝트" onClick={() => turn(1)}>→</button>
      </nav>
    </section>
  );
}
