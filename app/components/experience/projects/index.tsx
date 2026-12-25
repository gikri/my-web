import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { MathUtils } from "three";
import { PROJECTS } from "@constants";
import { SpaceBoi } from "../../models/SpaceBoi";

export default function Projects({ index }: { index: number }) {
  const orbit = useRef(-0.8);
  useFrame(({ camera, size, invalidate }, dt) => {
    const vertical = size.width < size.height;
    const angle = (index - 1.5) * 0.5;
    const view = MathUtils.damp(orbit.current, angle, 5, Math.min(dt, 0.05));
    orbit.current = view;
    const radius = vertical ? 14 : 11;
    camera.position.set(Math.sin(view) * radius, 5, Math.cos(view) * radius);
    const shift = vertical ? 0 : Math.min(5, size.width / size.height * 2.2);
    camera.lookAt(-shift * Math.cos(view), vertical ? 0.5 : 3.3, shift * Math.sin(view));
    if (Math.abs(angle - view) > 0.001) invalidate();
  });
  return <><color attach="background" args={["#242344"]} /><SpaceBoi /></>;
}

export function ProjectMenu({ index, onChange }: { index: number; onChange: (step: number) => void }) {
  const project = PROJECTS[index];
  return (
    <section className="project-menu">
      <nav aria-label="프로젝트 선택">
        {PROJECTS.map((entry, i) => (
          <button key={entry.title} aria-pressed={i === index} onClick={() => onChange(i)}>
            {entry.title}
          </button>
        ))}
      </nav>
      <article key={project.title} aria-live="polite">
        <p>{project.date}</p>
        <h2>{project.title}</h2>
        <p>{project.subtext}</p>
        <a href={project.url} target="_blank" rel="noopener noreferrer">
          GitHub 프로필 <span aria-hidden>↗</span>
        </a>
      </article>
    </section>
  );
}
