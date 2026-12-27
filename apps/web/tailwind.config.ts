import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#070812",
        panel: "#0d0f22",
        violet: { DEFAULT: "#8b5cf6", soft: "#a78bfa" },
        azure: "#3b82f6",
        cyan: { DEFAULT: "#22d3ee", soft: "#67e8f9" },
      },
      fontFamily: {
        display: ["var(--font-sora)", "system-ui", "sans-serif"],
        sans: ["var(--font-plex)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(139,92,246,.35), 0 8px 40px -8px rgba(34,211,238,.25)",
      },
    },
  },
  plugins: [],
};
export default config;
