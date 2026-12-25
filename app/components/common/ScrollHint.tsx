import { usePortalStore, useScrollStore } from "@stores";

export const ScrollHint = () => {
  const portal = usePortalStore(state => state.activePortalId);
  const atTop = useScrollStore(state => state.scrollProgress === 0);
  const projects = portal === "projects";

  return (
    <div aria-hidden className={`scroll-hint absolute inset-x-0 z-10 text-center pointer-events-none text-sm transition-opacity ${projects || atTop ? "opacity-100 delay-500" : "opacity-0"}`}>
      {projects ? "프로젝트를 선택하세요" : "아래로 스크롤"}
      {!projects && <svg className="mx-auto mt-1" width="18" height="12" viewBox="0 0 18 12">
        <path d="M3 3l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>}
    </div>
  );
};
