import { useMemo } from "react";

// One draw call for the stars beyond the doorway.
export default function Stars() {
  const positions = useMemo(() => Float32Array.from({ length: 1800 }, (_, i) => {
    const n = Math.sin((i + 1) * 41.37) * 43758.5453;
    const t = n - Math.floor(n);
    if (i % 3 === 2) return -1.5 - t * 14;
    return (t - 0.5) * (i % 3 === 0 ? 24 : 14);
  }), []);
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#fff9e9" size={0.021} transparent opacity={0.72} depthWrite={false} />
    </points>
  );
}
