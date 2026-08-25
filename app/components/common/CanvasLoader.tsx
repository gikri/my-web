'use client';

import { useGSAP } from "@gsap/react";
import { AdaptiveDpr, Preload, ScrollControls, useProgress } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import gsap from "gsap";
import { Suspense, useEffect, useRef, useState } from "react";
import { isMobile } from "react-device-detect";

import { useThemeStore } from "@stores";

import Preloader from "./Preloader";
import ProgressLoader from "./ProgressLoader";
import { ScrollHint } from "./ScrollHint";
import ThemeSwitcher from "./ThemeSwitcher";
import { useWebGLSupport, WebGLFallback } from "./WebGLCheck";
// import {Perf} from "r3f-perf"

const CanvasLoader = (props: { children: React.ReactNode }) => {
  const webglSupported = useWebGLSupport();
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const backgroundColor = useThemeStore((state) => state.theme.color);
  const { progress } = useProgress();
  const [isReady, setIsReady] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // 안전 장치: 에셋 캐시나 WebWorker 지연 등으로 progress 이벤트가 늦어지더라도 1.5초 후 강제 표시
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (progress === 100) {
      setIsReady(true);
    }
  }, [progress]);

  useGSAP(() => {
    if (isReady) {
      gsap.to('.base-canvas', { opacity: 1, duration: 0.8, ease: "power2.out" });
    }
  }, [isReady]);

  const noiseOverlayStyle: React.CSSProperties = {
    backgroundBlendMode: "soft-light",
    backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 600'%3E%3Cfilter id='a'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23a)'/%3E%3C/svg%3E\")",
    backgroundRepeat: "repeat",
    backgroundSize: "100px",
  };

  useGSAP(() => {
    if (ref.current) {
      gsap.to(ref.current, {
        backgroundColor: backgroundColor,
        duration: 0.6,
      });
    }
    if (canvasRef.current) {
      gsap.to(canvasRef.current, {
        backgroundColor: backgroundColor,
        duration: 0.6,
        ...noiseOverlayStyle,
      });
    }
  }, [backgroundColor]);

  if (webglSupported === false) {
    return <WebGLFallback />;
  }

  const isDesktop = mounted && !isMobile;
  const canvasStyle: React.CSSProperties = {
    position: "absolute",
    top: isDesktop ? '1rem' : 0,
    bottom: isDesktop ? '1rem' : 0,
    left: isDesktop ? '1rem' : 0,
    right: isDesktop ? '1rem' : 0,
    width: isDesktop ? 'calc(100% - 2rem)' : '100%',
    height: isDesktop ? 'calc(100% - 2rem)' : '100%',
    opacity: 0,
    overflow: "hidden",
    backgroundColor: backgroundColor,
    ...noiseOverlayStyle,
  };

  return (
    <div
      className="h-[100dvh] wrapper relative"
      style={{ backgroundColor: backgroundColor }}
    >
      <div
        className="h-[100dvh] relative"
        ref={ref}
        style={{ backgroundColor: backgroundColor }}
      >
        <Canvas
          className="base-canvas"
          shadows
          style={canvasStyle}
          ref={canvasRef}
          dpr={[1, 2]}
        >
          {/* <Perf/> */}
          <color attach="background" args={[backgroundColor]} />
          <Suspense fallback={null}>
            <ambientLight intensity={0.5} />

            <ScrollControls pages={4} damping={0.4} maxSpeed={1} distance={1} style={{ zIndex: 1 }}>
              {props.children}
              <Preloader />
            </ScrollControls>

            <Preload all />
          </Suspense>
          <AdaptiveDpr pixelated />
        </Canvas>
        <ProgressLoader progress={isReady ? 100 : progress} isReady={isReady} />
      </div>
      <ThemeSwitcher />
      <ScrollHint />
    </div>
  );
};

export default CanvasLoader;