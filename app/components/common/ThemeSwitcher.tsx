import { useThemeStore } from "@stores";
import Image from "next/image";
import { useEffect } from "react";

export default function ThemeSwitcher() {
  const { nextTheme, theme } = useThemeStore();
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.color);
  }, [theme.color]);

  return (
    <button className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 p-2.5 rounded-full hover:bg-white/10"
      onClick={nextTheme} aria-label="어두운 테마" aria-pressed={theme.type === 'dark'}>
      <Image src="/icons/night-mode.svg" width={24} height={24} alt="" />
    </button>
  );
}
