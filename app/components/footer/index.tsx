import { FOOTER_LINKS } from "@constants";
import Image from "next/image";

export default function Footer() {
  return (
    <footer className="flex flex-wrap items-center justify-center gap-2 text-sm sm:gap-6 sm:text-base">
      {FOOTER_LINKS.map(({ name, url, hoverText, icon }) => (
        <a key={name} href={url}
          className="inline-flex min-h-11 min-w-11 items-center justify-center whitespace-nowrap underline-offset-4 hover:underline focus-visible:underline"
          title={hoverText}>
          {url.startsWith("tel:") ? hoverText : <>
            <Image className="sm:hidden" src={icon} width={24} height={24} alt="" />
            <span className="sr-only sm:not-sr-only">{name}</span>
          </>}
        </a>
      ))}
    </footer>
  );
}
