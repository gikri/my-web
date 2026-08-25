'use client';

import { Text } from "@react-three/drei";

import { useProgress } from "@react-three/drei";
import gsap from "gsap";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import CloudContainer from "../models/Cloud";
import StarsContainer from "../models/Stars";
import WindowModel from "../models/WindowModel";
import TextWindow from "./TextWindow";

const Hero = () => {
  const titleRef = useRef<THREE.Mesh>(null);
  const { progress } = useProgress();
  const animatedRef = useRef(false);

  const startAnimation = () => {
    if (animatedRef.current || !titleRef.current) return;
    animatedRef.current = true;
    gsap.fromTo(
      titleRef.current.position,
      { y: -3 },
      { y: 2, duration: 2, ease: "power3.out" }
    );
  };

  useEffect(() => {
    if (progress === 100) {
      startAnimation();
    }
  }, [progress]);

  useEffect(() => {
    // 1.5초 후 강제 애니메이션 트리거 (진입 누락 방지)
    const timer = setTimeout(() => {
      startAnimation();
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  const fontProps = {
    font: "/soria-font.ttf",
    fontSize: 1.2,
  };

  return (
    <>
      <Text position={[0, 2, -10]} {...fontProps} ref={titleRef}>
        Hi, I am Gikri.
      </Text>
      <StarsContainer />
      <CloudContainer />
      <group position={[0, -25, 5.69]}>
        <pointLight castShadow position={[1, 1, -2.5]} intensity={60} distance={10} />
        <WindowModel receiveShadow />
        <TextWindow />
      </group>
    </>
  );
};

export default Hero;
