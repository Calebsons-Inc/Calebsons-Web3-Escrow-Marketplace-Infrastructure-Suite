import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        iris: {
          50: "#f3f3fe",
          100: "#e8e7fd",
          200: "#d4d1fb",
          300: "#b5aef8",
          400: "#8f82f3",
          500: "#6e59ec",
          600: "#5b43de",
          700: "#4c35c2",
          800: "#3f2d9d",
          900: "#35287e",
          950: "#201755",
        },
        escrow: {
          pending: "#f59e0b",
          funded: "#6e59ec",
          fulfilled: "#8b5cf6",
          released: "#10b981",
          disputed: "#ef4444",
          resolved: "#6b7280",
        },
      },
      fontFamily: {
        sans: ["var(--font-commissioner)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
