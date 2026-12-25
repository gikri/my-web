import { Edges, Text } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import gsap from "gsap";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { isMobile } from "react-device-detect";
import * as THREE from "three";

import { usePortalStore } from "@stores";
import type { Project } from "@types";

const koreanFont = "/Cafe24Oneprettynight-v2.0.woff";
const labelFont = "/Vercetti-Regular.woff";
const hasHangul = /[가-힣]/;

interface ProjectTileProps {
  project: Project;
  index: number;
  middleIndex: number;
  position: [number, number, number];
  rotation: [number, number, number];
  activeId: number | null;
  onClick: () => void;
  expandDirection?: 'up' | 'down';
}

const ProjectTile = ({ project, index, middleIndex, position, rotation, activeId, onClick, expandDirection = 'up' }: ProjectTileProps) => {
  const invalidate = useThree(state => state.invalidate);
  const entranceRef = useRef<THREE.Group>(null);
  const projectRef = useRef<THREE.Group>(null);
  const previousProject = useRef(project);
  const [pointerOver, setPointerOver] = useState(false);
  const isProjectSectionActive = usePortalStore((state) => state.activePortalId === "projects");
  const hovered = isProjectSectionActive && (activeId === index || (activeId === null && pointerOver));

  useLayoutEffect(() => {
    if (!projectRef.current) return;

    const [mesh, title, label, textBox, stack] = projectRef.current.children;

    const isUp = expandDirection === 'up';

    // Convert the centre of the grid to the tilted card's local coordinates.
    const target = hovered && isMobile
      ? new THREE.Vector3(-position[0], -position[1] - 1.25 + (isUp ? -1.8 : 1.8), 3.5)
        .applyEuler(new THREE.Euler(0, -rotation[1], 0))
      : new THREE.Vector3(0, 0, hovered ? 0.8 : 0);
    const targetRotY = hovered && isMobile ? -rotation[1] : 0;
    const targetScale = hovered ? (isMobile ? 1.8 : 1.3) : 1;

    const animation = gsap.timeline({ onUpdate: () => invalidate() });
    animation
      .to(projectRef.current.position, {
        x: target.x,
        y: target.y,
        z: target.z,
        duration: 0.4,
        ease: "power2.out"
      }, 0)
      .to(projectRef.current.rotation, {
        y: targetRotY,
        duration: 0.4,
        ease: "power2.out"
      }, 0)
      .to(projectRef.current.scale, {
        x: targetScale,
        y: targetScale,
        z: targetScale,
        duration: 0.4,
        ease: "power2.out"
      }, 0)
      .to(title.position, { y: hovered ? (isUp ? 1.1 : -0.9) : -0.8 }, 0)
      .to(textBox.position, { y: hovered ? (isUp ? 1 : -1) : 0 }, 0)
      .to(textBox, { fillOpacity: hovered ? 1 : 0, duration: 0.4 }, 0)
      .to(label.position, { y: hovered ? (isUp ? 2.6 : 0.6) : 1.4 }, 0)
      .to(mesh.scale, { y: hovered ? 2 : 1 }, 0)
      .to((mesh as THREE.Mesh).material, { opacity: hovered ? 1 : 0.82 }, 0)
      .to(mesh.position, { y: hovered ? (isUp ? 1 : -1) : 0 }, 0);

    animation
      .to(stack.scale, { x: hovered ? 1 : 0, y: hovered ? 1 : 0 }, 0)
      .to(stack.position, { y: isUp ? -0.58 : -2.58 }, 0);
    // A reused slot must not show the new project inside the old expanded card.
    if (previousProject.current !== project) {
      animation.progress(1);
      previousProject.current = project;
    }
    return () => { animation.kill(); };
  }, [project, hovered, position, rotation, expandDirection, invalidate]);

  useEffect(() => {
    const group = entranceRef.current;
    if (!group) return;
    if (!isProjectSectionActive) setPointerOver(false);
    const scale = isProjectSectionActive ? 1 : 0;
    const animation = gsap.timeline({
      onUpdate: () => invalidate(),
      delay: isProjectSectionActive ? Math.abs(index - middleIndex) * 0.15 : 0,
    });
    animation
      .to(group.position, { z: isProjectSectionActive ? position[2] : -10, duration: isProjectSectionActive ? 1.2 : 0.5 }, 0)
      .to(group.scale, { x: scale, y: scale, z: scale, duration: isProjectSectionActive ? 1 : 0.5 }, 0);
    return () => { animation.kill(); };
  }, [isProjectSectionActive, index, middleIndex, position, invalidate]);

  return (
    <group
      ref={entranceRef}
      position={[position[0], position[1], -10]}
      scale={0}
      rotation={rotation}
      onClick={(e) => {
        if (!isProjectSectionActive || e.delta > 5) return;
        e.stopPropagation();
        if (!pointerOver) onClick();
      }}
      onPointerOver={(e) => {
        if (!isProjectSectionActive) return;
        e.stopPropagation();
        if (!isMobile && e.pointerType === 'mouse') setPointerOver(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setPointerOver(false);
      }}>
      <group ref={projectRef}>
        <mesh>
          <planeGeometry args={[4.2, 2, 1]} />
          <meshBasicMaterial color="#FFF" transparent opacity={0.82}/>
          <Edges color="black" lineWidth={1.5} />
        </mesh>
        <Text
          font={hasHangul.test(project.title) ? koreanFont : "/soria-font.ttf"}
          color="black"
          position={[-1.9, -0.8, 0.101]}
          anchorX="left"
          anchorY="bottom"
          maxWidth={3.85}
          fontSize={hasHangul.test(project.title) ? 0.55 : 0.68}>
          {project.title}
        </Text>
        <group position={[-0.85, 1.4, 0.01]}>
          <mesh>
            <planeGeometry args={[2.5, 0.4]} />
            <meshBasicMaterial color="white" />
            <Edges color="black" lineWidth={1} />
          </mesh>
          <Text
            font={hasHangul.test(project.category) ? koreanFont : labelFont}
            color="black"
            position={[-1.11, 0, 0.01]}
            anchorX="left"
            anchorY="middle"
            fontSize={0.27}>
            {project.category.toUpperCase()}
          </Text>
        </group>
        <Text
          font={koreanFont}
          color="black"
          anchorX="left"
          anchorY="top"
          fillOpacity={0}
          maxWidth={3.8}
          lineHeight={1.3}
          overflowWrap="break-word"
          position={[-1.9, 0, 0.1]}
          fontSize={0.2}>
          {project.subtext}
        </Text>
        <group position={[0, -0.58, 0.1]} scale={[0, 0, 1]}>
          <mesh>
            <planeGeometry args={[3.85, 0.56]} />
            <meshBasicMaterial color="#222" />
          </mesh>
          <Text
            font={labelFont}
            color="white"
            position={[0, 0, 0.02]}
            maxWidth={3.65}
            textAlign="center"
            lineHeight={1.2}
            fontSize={0.17}>
            {project.stack}
          </Text>
        </group>
      </group>
    </group>
  );
};

export default ProjectTile;
