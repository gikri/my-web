import { useEffect, useMemo, useState } from "react";
import { isMobile } from "react-device-detect";
import ProjectTile from "./ProjectTile";

import { PROJECTS } from "@constants";
import { usePortalStore } from "@stores";

interface CarouselProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
}

const ProjectsCarousel = ({ position = [0, 0, 0], rotation = [0, 0, 0] }: CarouselProps) => {
  const [activeId, setActiveId] = useState<number | null>(null);
  const isActive = usePortalStore((state) => state.activePortalId === "projects");

  useEffect(() => {
    if (!isActive) setActiveId(null);
  }, [isActive]);

  const gridLayout = useMemo(() => {
    // PC 2x2 Grid Layout
    const PC_GRID_LAYOUT = [
      { position: [-4.5, -8.5, 2] as [number, number, number], rotation: [0, Math.PI / 12, 0] as [number, number, number] },
      { position: [-4.5, -5, 2] as [number, number, number],  rotation: [0, Math.PI / 12, 0] as [number, number, number] },
      { position: [4.5, -8.5, 2] as [number, number, number],  rotation: [0, -Math.PI / 12, 0] as [number, number, number] },
      { position: [4.5, -5, 2] as [number, number, number],   rotation: [0, -Math.PI / 12, 0] as [number, number, number] },
    ];

    // Mobile 2x2 Grid Layout (좀 더 오밀조밀하게 모으고, 각도도 조절 가능)
    const MOBILE_GRID_LAYOUT = [
      { position: [-2.5, -3, 2] as [number, number, number], rotation: [0, Math.PI / 16, 0] as [number, number, number] },
      { position: [-2.5, .5, 2] as [number, number, number],  rotation: [0, Math.PI / 16, 0] as [number, number, number] },
      { position: [2.5, -3, 2] as [number, number, number],  rotation: [0, -Math.PI / 16, 0] as [number, number, number] },
      { position: [2.5, .5, 2] as [number, number, number],   rotation: [0, -Math.PI / 16, 0] as [number, number, number] },
    ];

    return isMobile ? MOBILE_GRID_LAYOUT : PC_GRID_LAYOUT;
  }, []);

  const tiles = PROJECTS.map((project, i) => {
    const layout = gridLayout[i] || { position: [0, 0, 0] as [number, number, number], rotation: [0, 0, 0] as [number, number, number] };
    return (
      <ProjectTile
        key={i}
        project={project}
        index={i}
        middleIndex={1}
        position={layout.position}
        rotation={layout.rotation}
        activeId={activeId}
        onClick={() => setActiveId(activeId === i ? null : i)}
        expandDirection={i === 1 || i === 3 ? "down" : "up"}
      />
    );
  });

  return (
    <group position={position} rotation={rotation}>
      {tiles}
    </group>
  );
};

export default ProjectsCarousel;
