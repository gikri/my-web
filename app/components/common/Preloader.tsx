import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

// This mounts only when the initial scene's Suspense boundary resolves.
export default function Preloader({ onReady, onLost }: { onReady: () => void; onLost: () => void }) {
  const canvas = useThree(state => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener("webglcontextlost", onLost);
    onReady();
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [canvas, onReady, onLost]);
  return null;
}
