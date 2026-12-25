import { useEffect, type RefObject } from "react";
import { useScrollStore } from "@stores";

export default function ScrollWrapper({ ref, hidden, onEnter }: {
  ref: RefObject<HTMLDivElement | null>; hidden: boolean; onEnter: () => void;
}) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let height = el.clientHeight;
    const sync = () => {
      if (height !== el.clientHeight) return;
      const top = el.scrollTop / Math.max(1, el.scrollHeight - height);
      const value = Math.max(0, Math.min(1, top));
      el.parentElement?.style.setProperty('--flight', String(value));
      useScrollStore.getState().setScrollProgress(value);
    };
    const resize = new ResizeObserver(() => {
      if (height !== el.clientHeight) {
        height = el.clientHeight;
        el.scrollTop = useScrollStore.getState().scrollProgress * (el.scrollHeight - height);
      }
      sync();
    });
    resize.observe(el);
    el.addEventListener("scroll", sync, { passive: true });
    return () => {
      el.removeEventListener("scroll", sync);
      resize.disconnect();
    };
  }, [ref]);

  return (
    <div ref={ref} className="flight" inert={hidden} role="region" tabIndex={0} aria-label="3D 포트폴리오">
      <div>
        <button className="door-link" aria-label="창문으로 들어가기" onClick={onEnter} />
      </div>
    </div>
  );
}
