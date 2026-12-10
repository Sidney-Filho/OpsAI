import type { Config } from "tailwindcss";

// Design tokens live as CSS variables in globals.css.
// Here we only map them to Tailwind class names (bg-fog, text-ink, font-display...).
export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        fog: "var(--fog)",
        paper: "var(--paper)",
        ink: {
          DEFAULT: "var(--ink)",
          soft: "var(--ink-soft)",
          line: "var(--ink-line)",
        },
        slate: "var(--slate)",
        line: "var(--line)",
        signal: "var(--signal)",
        ok: "var(--ok)",
        alert: "var(--alert)",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: {
        reading: "44rem",
      },
    },
  },
  plugins: [],
} satisfies Config;
