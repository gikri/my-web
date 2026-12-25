
import { Edges, MeshPortalMaterial, Text, TextProps, useScroll } from '@react-three/drei';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { usePortalStore } from '@stores';
import gsap from "gsap";
import { useEffect, useMemo, useRef } from 'react';
import { isMobile } from 'react-device-detect';
import * as THREE from 'three';
import { TriangleGeometry } from './Triangle';

interface GridTileProps {
  id: string;
  title: string;
  textAlign: TextProps['textAlign'];
  children: React.ReactNode;
  color: string;
  position: THREE.Vector3;
}

const GridTile = (props: GridTileProps) => {
  const titleRef = useRef<THREE.Group>(null);
  const gridRef = useRef<THREE.Group>(null);
  const hoverBoxRef = useRef<THREE.Mesh>(null);
  const portalRef = useRef(null);
  const { title, textAlign, children, color, position, id } = props;
  const { camera } = useThree();
  const setActivePortal = usePortalStore((state) => state.setActivePortal);
  const activePortalId = usePortalStore((state) => state.activePortalId);
  const isActive = activePortalId === id;
  const data = useScroll();

  const isWork = id === 'work';

  useFrame(() => {
    const d = data.range(0.95, 0.05);
    if (isMobile && titleRef.current && 'fillOpacity' in titleRef.current) {
      titleRef.current.fillOpacity = d;
    }
  });

  const portalInto = (e: ThreeEvent<MouseEvent>) => {
    if (activePortalId || !gridRef.current?.parent?.visible || e.delta > 5) return;
    e.stopPropagation();
    setActivePortal(id);
    onPointerOut();
  };

  useEffect(() => {
    if (!portalRef.current) return;
    const blend = gsap.to(portalRef.current, { blend: isActive ? 1 : 0, duration: 0.5 });
    return () => { blend.kill(); };
  }, [isActive]);

  useEffect(() => {
    if (!isActive) return;
    const close = document.createElement('button');
    close.className = 'fixed close white';
    close.type = 'button';
    close.setAttribute('aria-label', '닫기');
    close.style.zIndex = '10';
    close.onclick = () => setActivePortal(null);
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActivePortal(null);
    };
    document.body.appendChild(close);
    close.focus({ preventScroll: true });
    document.addEventListener('keydown', handleEscape);
    const animation = gsap.fromTo(close, { scale: 0 }, { opacity: 1, scale: 1, duration: 0.4 });
    return () => {
      animation.kill();
      close.remove();
      document.removeEventListener('keydown', handleEscape);
      document.body.style.cursor = 'auto';
      camera.position.x = 0;
      camera.rotation.y = 0;
    };
  }, [camera, isActive, setActivePortal]);

  const fontProps: Partial<TextProps> = {
    font: "/soria-font.ttf",
    maxWidth: isMobile ? 4 : 2,
    anchorX: 'center',
    anchorY: 'bottom',
    fontSize: isMobile ? 0.18 : 0.7,
    letterSpacing: isMobile ? 0.18 : 0,
    color: 'white',
    textAlign: textAlign,
    fillOpacity: 0,
  };

  const onPointerOver = () => {
    if (activePortalId || isMobile || !gridRef.current?.parent?.visible) return;
    document.body.style.cursor = 'pointer';
    gsap.to(titleRef.current, {
      fillOpacity: 1
    });
    if (gridRef.current && hoverBoxRef.current) {
      gsap.to(gridRef.current.position, { z: 0.5, duration: 0.4});
      gsap.to(hoverBoxRef.current.scale, { x: 1, y: 1, z: 1, duration: 0.4 });
    }
  };

  const onPointerOut = () => {
    if (isMobile) return;
    document.body.style.cursor = 'auto';
    gsap.to(titleRef.current, {
      fillOpacity: 0
    });
    if (gridRef.current && hoverBoxRef.current) {
      gsap.to(gridRef.current.position, { z: 0, duration: 0.4});
      gsap.to(hoverBoxRef.current.scale, { x: 0, y: 0, z: 0, duration: 0.4 });
    }
  };

  const triangle = useMemo(() => {
    if (!isMobile) return null;
    const points = isWork ?
      [[-1, 2, 0], [-1, -2, 0], [3, -2, 0]] :
      [[-3, 2, 0], [1, -2, 0], [1, 2, 0]];
    return TriangleGeometry({ points });
  }, [isWork]);
  useEffect(() => () => triangle?.dispose(), [triangle]);

  return (
    <mesh ref={gridRef}
      position={position}
      onClick={portalInto}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}>
      {triangle ? <primitive object={triangle} attach="geometry" /> : <planeGeometry args={[4, 4, 1]} />}
      <group>
        <mesh position={[0, 0, -0.01]} ref={hoverBoxRef} scale={[0, 0, 0]}>
          <boxGeometry args={[4, 4, 0.5]}/>
          <meshPhysicalMaterial
            color="#444"
            transparent={true}
            opacity={0.3}
          />
          <Edges color="white" lineWidth={3}/>
        </mesh>
        <Text position={isMobile ? [isWork ? 1 : -1, isWork ? -1.7 : 1.5, 0.02] : [0, -1.8, 0.4]} {...fontProps} ref={titleRef}>
          {title}
        </Text>
      </group>
      <MeshPortalMaterial ref={portalRef} blend={0} resolution={0} blur={0}>
        <color attach="background" args={[color]} />
        {children}
      </MeshPortalMaterial>
    </mesh>
  );
}

export default GridTile;
