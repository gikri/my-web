import { Edges, Text, TextProps } from "@react-three/drei";
import { ThreeEvent } from "@react-three/fiber";
import gsap from "gsap";
import { useEffect, useMemo, useRef, useState } from "react";
import { isMobile } from "react-device-detect";
import * as THREE from "three";

import { usePortalStore } from "@stores";
import { Project } from "@types";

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
  const entranceRef = useRef<THREE.Group>(null);
  const projectRef = useRef<THREE.Group>(null);
  const [pointerOver, setPointerOver] = useState(false);
  const isProjectSectionActive = usePortalStore((state) => state.activePortalId === "projects");
  const hovered = isProjectSectionActive && (pointerOver || activeId === index);

  const titleProps = useMemo(() => ({
    font: "/soria-font.ttf",
    color: "black",
  }), []);

  const subtitleProps: Partial<TextProps> = useMemo(() => ({
    font: "/Vercetti-Regular.woff",
    color: "black",
    anchorX: "left",
    anchorY: "top",
  }), []);

  const koreanFontProps: Partial<TextProps> = useMemo(() => ({
    font: "/Cafe24Oneprettynight-v2.0.woff",
    color: "black",
    anchorX: "left",
    anchorY: "top",
  }), []);

  useEffect(() => {
    if (!projectRef.current) return;

    const [mesh, title, dateGroup, textBox, button] = projectRef.current.children;

    const isUp = expandDirection === 'up';

    // Convert the centre of the grid to the tilted card's local coordinates.
    const target = hovered && isMobile
      ? new THREE.Vector3(-position[0], -position[1] - 1.25 + (isUp ? -1.8 : 1.8), 3.5)
        .applyEuler(new THREE.Euler(0, -rotation[1], 0))
      : new THREE.Vector3(0, 0, hovered ? 0.8 : 0);
    const targetRotY = hovered && isMobile ? -rotation[1] : 0;
    const targetScale = hovered ? (isMobile ? 1.8 : 1.3) : 1;

    const animation = gsap.timeline();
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
      .to(dateGroup.position, { y: hovered ? (isUp ? 2.6 : 0.6) : 1.4 }, 0)
      .to(mesh.scale, { y: hovered ? 2 : 1 }, 0)
      .to((mesh as THREE.Mesh).material, { opacity: hovered ? 1 : 0.82 }, 0)
      .to(mesh.position, { y: hovered ? (isUp ? 1 : -1) : 0 }, 0);

    if (project.url) {
      animation
        .to(button.scale, { y: hovered ? 1 : 0, x: hovered ? 1 : 0 }, 0)
        .to(button.position, { z: hovered ? 0.3 : -1, y: hovered ? (isUp ? -0.6 : -2.6) : -0.6 }, 0);
    }
    return () => { animation.kill(); };
  }, [hovered, position, rotation, expandDirection, project.url]);

  useEffect(() => {
    const group = entranceRef.current;
    if (!group) return;
    if (!isProjectSectionActive) setPointerOver(false);
    const scale = isProjectSectionActive ? 1 : 0;
    const animation = gsap.timeline({
      delay: isProjectSectionActive ? Math.abs(index - middleIndex) * 0.15 : 0,
    });
    animation
      .to(group.position, { z: isProjectSectionActive ? position[2] : -10, duration: isProjectSectionActive ? 1.2 : 0.5 }, 0)
      .to(group.scale, { x: scale, y: scale, z: scale, duration: isProjectSectionActive ? 1 : 0.5 }, 0);
    return () => { animation.kill(); };
  }, [isProjectSectionActive, index, middleIndex, position]);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!hovered || !project.url || e.delta > 5) return;
    window.open(project.url, '_blank', 'noopener,noreferrer');
    const button = e.eventObject;
    gsap.to(button.position, { z: 0, duration: 0.1 })
      .then(() => gsap.to(button.position, { z: 0.3, duration: 0.3 }));
  };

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
          {...titleProps}
          position={[-1.9, -0.8, 0.101]}
          anchorX="left"
          anchorY="bottom"
          maxWidth={4}
          fontSize={0.68}>
          {project.title}
        </Text>
        <group position={[-1.25, 1.4, 0.01]}>
          <mesh>
            <planeGeometry args={[1.7, 0.4, 1]} />
            <meshBasicMaterial color="white" />
            <Edges color="black" lineWidth={1} />
          </mesh>
          <Text
            {...subtitleProps}
            position={[-0.7, 0.2, 0.01]}
            fontSize={0.3}>
            {project.date.toUpperCase()}
          </Text>
        </group>
        <Text
          {...koreanFontProps}
          maxWidth={3.8}
          position={[-1.9, 2.3, 0.1]}
          fontSize={0.2}>
          {project.subtext}
        </Text>
        {project.url && (
          <group
            position={[1.3, -0.6, -1]}
            scale={[0, 0, 1]}
            onClick={handleClick}
            onPointerOver={() => document.body.style.cursor = 'pointer'}
            onPointerOut={() => document.body.style.cursor = 'auto'}>
            <mesh>
              <boxGeometry args={[1.1, 0.4, 0.2]} />
              <meshBasicMaterial color="#222" />
              <Edges color="white" lineWidth={1} />
            </mesh>
            <Text
              {...subtitleProps}
              color="white"
              position={[-0.4, 0.15, 0.2]}
              fontSize={0.25}>
              VIEW ↗
            </Text>
          </group>
        )}
      </group>
    </group>
  );
};

export default ProjectTile;
