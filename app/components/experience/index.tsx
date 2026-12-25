import Image from "next/image";
import { usePortalStore } from "@stores";
import Footer from "../footer";

export default function Experience({ onBack }: { onBack: () => void }) {
  const open = usePortalStore(state => state.setActivePortal);
  return (
    <section className="gallery" aria-label="포트폴리오">
      <button className="back-to-sky" onClick={onBack}>↑ 처음으로</button>
      <nav className="destinations">
        <button aria-label="경력" onClick={() => open("work")}>
          <Image src="/classroom.webp" width={640} height={768} alt="" unoptimized />
          <span>Work</span>경력
        </button>
        <button aria-label="프로젝트" onClick={() => open("projects")}>
          <Image src="/space.webp" width={640} height={768} alt="" unoptimized />
          <span>Projects</span>프로젝트
        </button>
      </nav>
      <Footer />
    </section>
  );
}
