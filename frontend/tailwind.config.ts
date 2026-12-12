import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-nunito)", "ui-rounded", "system-ui", "sans-serif"],
      },
      colors: {
        duo: {
          green: "#58CC02",
          greenDark: "#46A302",
          blue: "#1CB0F6",
          blueDark: "#1899D6",
          red: "#FF4B4B",
          redDark: "#EA2B2B",
          gold: "#FFC800",
          goldDark: "#E5A500",
          purple: "#CE82FF",
          purpleDark: "#A560E8",
          gray: "#E5E5E5",
          grayDark: "#AFAFAF",
          ink: "#3C3C3C",
          muted: "#777777",
        },
      },
      keyframes: {
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-6px)" },
          "40%": { transform: "translateX(6px)" },
          "60%": { transform: "translateX(-4px)" },
          "80%": { transform: "translateX(4px)" },
        },
        "bounce-subtle": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
      animation: {
        shake: "shake 0.35s ease-in-out",
        "bounce-subtle": "bounce-subtle 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
