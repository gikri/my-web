import { useScroll } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect } from "react";
import { isMobile } from "react-device-detect";
import * as THREE from "three";
import { usePortalStore } from "@stores";
import { PROJECTS } from "@constants";
import { SpaceBoi } from "../../models/SpaceBoi";
import ProjectsCarousel from "./ProjectsCarousel";


const Projects = () => {
  const isActive = usePortalStore((state) => state.activePortalId === "projects");
  const page = usePortalStore(state => state.projectPage);
  const activeId = usePortalStore(state => state.activeProject);
  const onSelect = usePortalStore(state => state.selectProject);
  const { el } = useScroll();

  useEffect(() => {
    if (!isActive) return;
    const overflow = el.style.overflowY;
    el.style.overflowY = 'hidden';
    return () => { el.style.overflowY = overflow; };
  }, [isActive, el]);

  useFrame(({ camera, pointer }, delta) => {
    if (!isActive || !(camera instanceof THREE.PerspectiveCamera)) return;
    // Fit the grid and the expanded card, including its travel toward the camera.
    const halfWidth = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    const distance = isMobile
      ? Math.max(10, 5.1 / halfWidth, 3.5 + 4.3 / halfWidth)
      : Math.max(7, 0.8 + 7.8 / halfWidth);
    const { damp } = THREE.MathUtils;
    camera.position.x = damp(camera.position.x, isMobile ? 1 : 2, 7, delta);
    camera.position.y = damp(camera.position.y, -39.5 + distance, 7, delta);
    camera.position.z = damp(camera.position.z, isMobile ? 5.75 : 11.25 - pointer.y * 0.4, 7, delta);
    camera.rotation.y = damp(camera.rotation.y, isMobile ? 0 : -pointer.x * 0.14, 5, delta);
  });

  return (
    <group>
      <SpaceBoi rotation={new THREE.Euler(0, 0, 0)} scale={new THREE.Vector3(1, 1, 1)} position={new THREE.Vector3(0, -1, 0)}/>
      <ProjectsCarousel position={[0, 8.5, 0]} page={page} activeId={activeId} onSelect={onSelect} />
    </group>
  );
};

export default Projects;

const pageSize = 4;
const pages = Math.ceil(PROJECTS.length / pageSize);

export function ProjectNavigation() {
  const { projectPage: page, activeProject, setProjectPage, selectProject } = usePortalStore();
  const entries = PROJECTS.slice(page * pageSize, (page + 1) * pageSize);
  const active = activeProject === null ? null : entries[activeProject];
  return (
    <nav aria-label="프로젝트 탐색" className="project-pages absolute inset-x-0 z-10 mx-auto flex w-fit items-center gap-3">
      <div className="project-keys">
        {entries.map(({ title }, i) => (
          <button key={title} aria-expanded={activeProject === i}
            onClick={() => selectProject(activeProject === i ? null : i)}>{title}</button>
        ))}
      </div>
      <button aria-label="이전 프로젝트" onClick={() => setProjectPage((page + pages - 1) % pages)}>←</button>
      <span aria-live="polite" className="text-sm">
        {page + 1} / {pages}
        {active && <span className="sr-only">{active.title} {active.subtext} {active.stack}</span>}
      </span>
      <button aria-label="다음 프로젝트" onClick={() => setProjectPage((page + 1) % pages)}>→</button>
    </nav>
  );
}
