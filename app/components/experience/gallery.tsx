import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { MathUtils, Points } from "three";
import Preloader from "../common/Preloader";
import { SceneBoundary } from "../common/WebGLCheck";

const works = [
  {
    title: "Wanderer above the Sea of Fog", artist: "betocarrillo",
    file: "wanderer_above_the_sea_of_fog", license: "by-sa",
    source: "wanderer-above-the-sea-of-fog-518e605e9b734c86aab5bc22f9797f77",
    center: [0, 3, 0], radius: 26, height: 4, angle: 0.26,
  },
  {
    title: "The Persistence of Memory", artist: "arloopa",
    file: "dalithe_persistence_of_memory", license: "by",
    source: "dalithe-persistence-of-memory-ab3e99facbdb4d9d8661d3f07815638e",
    center: [0, 1.5, 0], radius: 4.7, height: 3.2, angle: -0.18,
  },
  {
    title: "Need Some Space?", artist: "Loïc Norgeot",
    file: "need_some_space-transformed", license: "by",
    source: "need-some-space-d6521362b37b48e3a82bce4911409303",
    center: [1.47, 1.34, -1.48], radius: 4.6, height: 2, angle: 0.3,
  },
];

function Artwork({ index, offset }: { index: number; offset: number }) {
  const work = works[index];
  const { scene, nodes } = useGLTF("/models/" + work.file + ".glb");
  const angle = useRef(work.angle - 0.14);
  const gl = useThree(state => state.gl);
  const invalidate = useThree(state => state.invalidate);
  useEffect(() => {
    const draw = () => invalidate();
    gl.domElement.addEventListener("pointermove", draw);
    return () => gl.domElement.removeEventListener("pointermove", draw);
  }, [gl, invalidate]);
  useFrame(({ camera, pointer, size }, dt) => {
    const [x, y, z] = work.center;
    const radius = work.radius * Math.max(1, Math.min(1.6, size.height / size.width));
    const target = work.angle + offset * 0.36 + pointer.x * 0.21;
    angle.current = MathUtils.damp(angle.current, target, 5, Math.min(dt, 0.05));
    camera.position.set(
      x + radius * Math.sin(angle.current),
      work.height + pointer.y * radius * 0.04,
      z + radius * Math.cos(angle.current),
    );
    camera.lookAt(x, y, z);
    if (Math.abs(angle.current - target) > 0.001) invalidate();
  });
  const stars = nodes.Object_2;
  if (stars instanceof Points) return (
    <points geometry={stars.geometry} rotation={[-Math.PI / 2, 0, 0]} scale={0.013}>
      <pointsMaterial size={0.01} color="#d9ebff" transparent opacity={0.82} depthWrite={false} />
    </points>
  );
  return <primitive object={scene} />;
}

export default function Gallery({ onCover }: { onCover: (covered: boolean) => void }) {
  const rail = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(-1);
  const [loaded, setLoaded] = useState(-1);
  const [failed, setFailed] = useState<number | null>(null);
  const index = Math.max(0, Math.round(progress));
  const current = works[index];
  const ready = useCallback(() => setLoaded(index), [index]);
  const lost = useCallback(() => setFailed(index), [index]);
  const visible = progress > -0.99;
  const loading = visible && failed !== index && loaded !== index;

  useEffect(() => {
    if (!loading) return;
    const timer = window.setTimeout(lost, 20000);
    return () => window.clearTimeout(timer);
  }, [loading, lost]);

  useEffect(() => {
    const section = rail.current;
    if (!section) return;
    const sync = () => {
      const height = section.clientHeight / works.length;
      const top = section.getBoundingClientRect().top;
      setProgress(MathUtils.clamp(-top / height, -1, works.length - 1));
      onCover(top <= 1);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      onCover(false);
    };
  }, [onCover]);

  const go = (step: number) => {
    const section = rail.current;
    if (!section) return;
    window.scrollTo({ top: section.offsetTop + step * section.clientHeight / works.length, behavior: "smooth" });
  };
  return (
    <section ref={rail} className="art-rail" style={{ height: `${works.length * 100}dvh` }} aria-label="3D 갤러리">
      <div className="art-stage">
        {visible && failed !== index && <SceneBoundary onFailure={lost}>
          <Canvas frameloop="demand" dpr={[1, 1.5]} camera={{ fov: 38, near: 0.02, far: 1200 }}>
            <Suspense key={index} fallback={null}>
              <Artwork index={index} offset={progress - index} />
              <Preloader onReady={ready} onLost={lost} />
            </Suspense>
          </Canvas>
        </SceneBoundary>}
        {loading && <p className="art-message" role="status">작품 불러오는 중</p>}
        {failed === index && <p className="art-message" role="alert">작품을 불러오지 못했습니다. 다른 작품을 선택해 주세요.</p>}
        <button className="art-back" aria-label="경력과 프로젝트로 돌아가기" onClick={() => go(-1)}>↑ 경력 · 프로젝트</button>
        <div className="art-caption" key={index} aria-live="polite">
          <p>3D Gallery　/　0{index + 1} — 0{works.length}</p>
          <h2>{current.title}</h2>
          <a href={`https://sketchfab.com/3d-models/${current.source}`} target="_blank" rel="noopener noreferrer">{current.artist} ↗</a>
          <a href={`https://creativecommons.org/licenses/${current.license}/4.0/`} target="_blank" rel="noopener noreferrer">CC {current.license.toUpperCase()} 4.0</a>
        </div>
        <nav aria-label="작품 탐색">
          <button aria-label="이전 작품" disabled={!index} onClick={() => go(index - 1)}>←</button>
          <button aria-label="다음 작품" disabled={index === works.length - 1} onClick={() => go(index + 1)}>→</button>
        </nav>
      </div>
    </section>
  );
}
