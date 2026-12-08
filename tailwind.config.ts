import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#F4F1EA",
        sage: "#DFE7DA",
        sand: "#DDD2BC",
        paper: "#ffffff",
        navy: "#202820",
        ink: "#202820",
        blue: "#255B39",
        deep: "#173D2B",
        muted: "#5c6570",
        mist: "#DFE7DA",
      },
      fontFamily: {
        sans: ["var(--font-source-sans)", "Segoe UI", "sans-serif"],
        serif: ["var(--font-fraunces)", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(20, 35, 59, 0.04), 0 12px 32px rgba(20, 35, 59, 0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
