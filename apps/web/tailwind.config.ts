import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx,mdx}",
    "./components/**/*.{ts,tsx,mdx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        midnight: "#111c30",
        ink: "rgb(var(--ink) / <alpha-value>)",
        paper: "rgb(var(--paper) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        circuit: "rgb(var(--accent) / <alpha-value>)",
        highlight: "var(--highlight)",
        pulse: "var(--pulse)",
        slate: {
          50: "rgb(var(--paper) / <alpha-value>)",
          100: "var(--soft)",
          200: "var(--line)",
          300: "var(--rule)",
          500: "var(--muted)",
          600: "var(--secondary)",
          700: "var(--body)"
        }
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"]
      },
      boxShadow: {
        soft: "0 12px 40px rgba(15, 23, 42, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
