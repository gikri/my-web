import type { Config } from "tailwindcss";

export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
      fontFamily: {
        serif: ['var(--font-soria)', 'serif'],
        sans: ['system-ui', '"Apple SD Gothic Neo"', '"Malgun Gothic"', '"Noto Sans KR"', 'sans-serif'],
      }
    },
  },
  plugins: [],
} satisfies Config;
