import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0B0E14",
          soft: "#11151F",
          line: "#232938",
        },
        paper: {
          DEFAULT: "#F7F8FA",
          dim: "#ECEEF2",
        },
        signal: {
          DEFAULT: "#6C5CE7",
          soft: "#8C7EF0",
          dim: "#473B9E",
        },
        amber: {
          DEFAULT: "#E8A33D",
          dim: "#7A5A22",
        },
        coral: {
          DEFAULT: "#E5484D",
          dim: "#7A2629",
        },
        mint: {
          DEFAULT: "#2DD4A7",
          dim: "#1A6E58",
        },
      },
      fontFamily: {
        mono: [
          "var(--font-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace",
        ],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "patch-stripes":
          "repeating-linear-gradient(135deg, rgba(232,163,61,0.16) 0px, rgba(232,163,61,0.16) 6px, transparent 6px, transparent 12px)",
      },
      boxShadow: {
        panel: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 8px 24px -12px rgba(0,0,0,0.5)",
      },
    },
  },
  plugins: [],
};

export default config;
