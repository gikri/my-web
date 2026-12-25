import { useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useThemeStore } from "@stores";
import { SRGBColorSpace } from "three";

const clouds = [
  [-0.47, -3.45, -3, 7, 1],
  [-0.18, -3.3, -2, 5.6, 0.9],
  [0.55, -1.6, -4, 6.2, 0.86],
  [0.24, -3, -1.6, 5, 1],
  [0.52, -2.65, 1.7, 3.4, 0.55],
  [-0.52, -2.3, 2, 3, 0.4],
  [0.56, 2.35, -3, 3, 0.5],
];

export default function Clouds() {
  const texture = useTexture('/cloud.png');
  texture.colorSpace = SRGBColorSpace;
  const aspect = useThree(state => state.size.width / state.size.height);
  const dark = useThemeStore(state => state.theme.type === 'dark');
  return <group>
    {clouds.map(([x, y, z, width, opacity], i) => (
      <mesh key={i} position={[x * (7 - z) * aspect * 0.77, y, z]} rotation={[0, 0, i * 2.3]}>
        <planeGeometry args={[width, width]} />
        <meshBasicMaterial map={texture} color={dark ? "#9b91d2" : "#fffaf6"} transparent
          opacity={dark ? opacity * 0.58 : opacity} depthWrite={false} />
      </mesh>
    ))}
  </group>;
}
