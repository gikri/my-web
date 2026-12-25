import { type RefObject, useEffect, useMemo } from "react";
import { CanvasTexture, DoubleSide, Group, Path, Shape, SRGBColorSpace } from "three";
import { useThemeStore } from "@stores";

function arch(path: Path, r: number) {
  path.moveTo(-r, -1.28);
  path.lineTo(-r, 0.54);
  path.absarc(0, 0.54, r, Math.PI, 0, true);
  path.lineTo(r, -1.28);
  path.closePath();
}

const opening = new Shape();
arch(opening, 0.86);
const rim = new Shape();
arch(rim, 1);
const inside = new Path();
arch(inside, 0.85);
rim.holes.push(inside);
const bevel = { depth: 0.16, bevelSize: 0.025, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 40 };

function horizon(dark: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error("Sky texture unavailable");
  const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
  const colors = dark ? ['#17529d','#889ce3','#f1af9d','#fff3bd'] : ['#090d3d','#362982','#b88ce9','#ffd6b5'];
  colors.forEach((color, i) => sky.addColorStop([0, 0.52, 0.83, 1][i], color));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 512, 768);
  ctx.fillStyle = "white";
  for (let i = 1; i <= 340; i++) {
    const x = (Math.sin(i * 46.8) * 15000) & 511;
    const y = Math.abs(Math.cos(i * 96.7) * 10000) % 710;
    const radius = 0.4 + (i % 6) * 0.21;
    ctx.globalAlpha = (i % 5 + 1) / 5;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    if (i % 29 === 0) {
      ctx.fillRect(x - 7, y, 14, 1);
      ctx.fillRect(x, y - 7, 1, 14);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.repeat.set(1 / 1.72, 1 / 2.68);
  texture.offset.set(0.5, 1.28 / 2.68);
  return texture;
}

export default function WindowModel({ planet }: { planet: RefObject<Group | null> }) {
  const dark = useThemeStore(state => state.theme.type === 'dark');
  const sky = useMemo(() => horizon(dark), [dark]);
  useEffect(() => () => sky.dispose(), [sky]);
  return <>
    <mesh position={[0, 0, -0.12]}>
      <shapeGeometry args={[opening, 40]} />
      <meshBasicMaterial map={sky} />
    </mesh>
    <mesh position={[0, 0, -0.15]}>
      <extrudeGeometry args={[rim, bevel]} />
      <meshStandardMaterial color="#edeaff" roughness={0.3} metalness={0.22} />
    </mesh>
    <group ref={planet}>
      <mesh position={[0, 0, 0.3]}>
        <sphereGeometry args={[0.445, 48, 32]} />
        <meshStandardMaterial color={dark ? "#ffc477" : "#ff8d72"} roughness={0.8} />
      </mesh>
      <group position={[0, 0, 0.3]} rotation={[1.31, 0, 0]}>
        {[[0.57, 0.73], [0.76, 0.79], [0.83, 0.838]].map(([inner, outer]) => (
          <mesh key={inner}>
            <ringGeometry args={[inner, outer, 96]} />
            <meshBasicMaterial color="#ffe3ba" side={DoubleSide} />
          </mesh>
        ))}
      </group>
      <mesh position={[-0.42, 0.73, 0.12]}>
        <sphereGeometry args={[0.085, 20, 14]} />
        <meshStandardMaterial color="#fcf6ff" />
      </mesh>
    </group>
    {Array.from({ length: 5 }, (_, i) => (
      <mesh key={i} position={[0, -1.32 - i * 0.15, 0.04 + i * 0.255]}>
        <boxGeometry args={[2.07 - i * 0.11, 0.09, 0.31]} />
        <meshStandardMaterial color="#d6dbff" metalness={0.28} />
      </mesh>
    ))}
  </>;
}
