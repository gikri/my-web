import { useProgress } from "@react-three/drei";

export default function ProgressLoader() {
  const progress = useProgress(state => state.progress);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-10 z-10 text-center text-sm">
      3D 불러오는 중 {Math.min(99, Math.round(progress))}%
    </div>
  );
}
