import { usePortalStore, useScrollStore } from "@stores";
import { AnimeClassRoom } from "../../models/AnimeClassRoom";
import Timeline from "./Timeline";

export default function Work() {
  const isActive = usePortalStore(state => state.activePortalId === 'work');
  const progress = useScrollStore(state => state.scrollProgress);
  return (
    <group>
      <AnimeClassRoom scale={2} position={[0, -5, -16]} />
      <Timeline progress={isActive ? progress : 0} />
    </group>
  );
}
