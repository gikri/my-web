'use client';

import { useScroll } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { isMobile } from "react-device-detect";
import * as THREE from "three";
import { usePortalStore, useScrollStore } from "@stores";

export default function ScrollWrapper({ children }: { children: React.ReactNode }) {
  const data = useScroll();
  const size = useThree(state => state.size);
  const connected = useThree(state => state.events.connected === data.el);
  const portal = usePortalStore(state => state.activePortalId);
  const setProgress = useScrollStore(state => state.setScrollProgress);

  // ScrollControls ignores events on the first frame after connecting or resizing.
  useEffect(() => {
    if (!connected) return;
    const atEnd = data.offset > 0.96;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (atEnd) data.el.scrollTop = data.el.scrollHeight;
        data.el.dispatchEvent(new Event("scroll"));
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [connected, data, size]);

  useEffect(() => {
    data.el.tabIndex = portal ? -1 : 0;
    data.el.setAttribute('aria-label', '3D 포트폴리오');
    data.el.setAttribute('role', 'region');
    if (portal === 'work') setProgress(0);
  }, [data.el, portal, setProgress]);

  useFrame(({ camera, pointer }, delta) => {
    if (portal || !(camera instanceof THREE.PerspectiveCamera)) return;
    const turn = THREE.MathUtils.smoothstep(data.offset, 0, 0.3);
    const descent = data.range(0.3, 0.5);
    const gallery = THREE.MathUtils.smoothstep(data.offset, 0.8, 1);
    // Keep both portal edges and the heading inside the camera on narrow screens.
    const halfWidth = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    const distance = Math.max(5.6, (isMobile ? 2.5 : 4.7) / halfWidth + 0.5);
    camera.rotation.x = -Math.PI / 2 * turn;
    camera.position.y = -37 * descent + (distance - 4.5) * gallery;
    camera.position.z = 5 + 8 * gallery;
    if (!isMobile) {
      camera.rotation.y = THREE.MathUtils.damp(camera.rotation.y, -pointer.x * (1 - turn) * Math.PI / 90, 4, delta);
    }

    const progress = data.offset < 0.02 ? 0 : data.offset > 0.96 ? 1 : 0.5;
    if (progress !== useScrollStore.getState().scrollProgress) setProgress(progress);
  });

  return <>{children}</>;
}
