import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/content/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}"
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        surface: {
          ink: "#050507",
          panel: "#0d0d12",
          raised: "#15151d",
          border: "rgba(255,255,255,0.08)"
        },
        neon: {
          pink: "#ff2d9a",
          cyan: "#38d5ff",
          lime: "#a3ff6f",
          amber: "#ffc75a"
        }
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(255,45,154,0.25), 0 18px 80px rgba(255,45,154,0.12)",
        panel: "0 14px 50px rgba(0,0,0,0.35)"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "sans-serif"]
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)"
      }
    }
  },
  plugins: []
};

export default config;
