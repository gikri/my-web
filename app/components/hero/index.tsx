'use client';

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { Group, MathUtils } from "three";
import { useScrollStore } from "@stores";
import WindowModel from "../models/WindowModel";
import Clouds from "../models/Cloud";
import Stars from "../models/Stars";

export default function Hero() {
  const doorway = useRef<Group>(null);
  const world = useRef<Group>(null);
  const planet = useRef<Group>(null);
  const invalidate = useThree(state => state.invalidate);
  const pointer = useRef(0);
  const position = useRef(useScrollStore.getState().scrollProgress);
  const tilt = useRef(0);

  useEffect(() => {
    const unsubscribe = useScrollStore.subscribe(() => invalidate());
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || position.current > 0.7) return;
      pointer.current = e.clientX / window.innerWidth - 0.5;
      invalidate();
    };
    window.addEventListener('pointermove', move);
    return () => {
      unsubscribe();
      window.removeEventListener('pointermove', move);
    };
  }, [invalidate]);

  useFrame(({ camera, size }, dt) => {
    if (!doorway.current || !world.current || !planet.current) return;
    const target = useScrollStore.getState().scrollProgress;
    const time = Math.min(dt, 0.05);
    const t = MathUtils.damp(position.current, target, 14, time);
    const x = MathUtils.damp(tilt.current, pointer.current, 7, time);
    position.current = t;
    tilt.current = x;
    const aspect = size.width / size.height;
    const portrait = aspect < 0.95;
    const scale = portrait ? Math.min(0.73, aspect * 1.8) : Math.min(1.07, aspect * 0.79);
    const align = MathUtils.smoothstep(t, 0, 0.49);
    const fly = MathUtils.smoothstep(t, 0.1, 0.92);
    const reset = 1 - align;
    camera.position.set(0, 0, 7 - 8.8 * fly);
    camera.rotation.set(0, 0, 0);
    world.current.visible = t < 0.79;
    doorway.current.scale.setScalar(scale);
    doorway.current.position.set((portrait ? 0 : 1.07 * aspect) * reset, (portrait ? -0.48 : 0.28) * reset, 0);
    doorway.current.rotation.y = (-0.33 + x * 0.32) * reset;
    doorway.current.rotation.x = 0.06 * reset;
    planet.current.position.x = x * 0.22 * reset + align * 0.03;
    planet.current.position.y = 0.21 + MathUtils.smoothstep(t, 0.36, 0.72) * 2.8;
    planet.current.rotation.z = 0.28 + x * 0.3 + t;
    if (Math.abs(t - target) > 0.0001 || Math.abs(x - pointer.current) > 0.001) invalidate();
  });

  return (
    <>
      <Stars />
      <group ref={world}>
        <ambientLight intensity={1.6} />
        <directionalLight color="#fff3db" position={[-4, 6, 4]} intensity={2.8} />
        <directionalLight color="#a4c8ff" position={[4, 0, 3]} intensity={1.1} />
        <Clouds />
        <group ref={doorway}>
          <WindowModel planet={planet} />
        </group>
      </group>
    </>
  );
}
