import type { Config } from "tailwindcss";

/**
 * Design tokens — Sri Ramakrishna Students Home
 *
 * night   — pre-dawn indigo sky at the 5:55 first bell
 * ochre   — the ochre of the Ramakrishna tradition; marigold at the shrine
 * kumkum  — sacred red; used only for tiny marks, never large areas
 * paper   — warm handmade-paper ground
 * ink     — indigo-leaning text ink (not brown-black)
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        night: {
          DEFAULT: "#182137",
          soft: "#222D4A",
          line: "#313D5F",
        },
        ochre: {
          DEFAULT: "#DC8E1F",
          deep: "#A96A0E",
          text: "#8C5A10",
          faint: "#F6E7CC",
        },
        kumkum: "#9C2B1F",
        paper: {
          DEFAULT: "#F7F5EE",
          panel: "#FFFFFF",
          shade: "#EFEBDE",
        },
        ink: {
          DEFAULT: "#232838",
          soft: "#4C536A",
          faint: "#7C819399",
        },
        line: "#E2DDCD",
        moon: "#EDEAE0",
      },
      fontFamily: {
        display: ['"Libre Caslon Text"', "Georgia", "serif"],
        body: ["Spectral", "Georgia", "serif"],
        ui: ['"IBM Plex Sans"', "system-ui", "sans-serif"],
      },
      maxWidth: {
        page: "72rem",
        prose2: "42rem",
      },
      letterSpacing: {
        label: "0.14em",
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        rise: "rise 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};
export default config;
