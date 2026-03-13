import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "Space Grotesk", "sans-serif"],
        mono: ["var(--font-mono)", "JetBrains Mono", "monospace"],
      },
      colors: {
        bg: "var(--bg)", bg1: "var(--bg1)", bg2: "var(--bg2)",
        bg3: "var(--bg3)", bg4: "var(--bg4)",
        accent: "var(--accent)", accent2: "var(--accent2)",
      },
    },
  },
  plugins: [],
};

export default config;
