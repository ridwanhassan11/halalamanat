import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        emeraldDeep: "#0F4C3A",
        emeraldDark: "#093326",
        emeraldSoft: "#E8F3EE",
        ivory: "#FAF8F3",
        parchment: "#F3EFE4",
        goldAccent: "#B8860B",
        goldLight: "#F5E9C9",
        ink: "#1B2420",
        mutedInk: "#55635D",
      },
      fontFamily: {
        sans: ["var(--font-bengali)", "var(--font-jakarta)", "sans-serif"],
        serif: ["var(--font-bengali)", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
