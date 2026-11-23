import type { Config } from "tailwindcss";

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#14263B",
        medblue: { DEFAULT: "#2878B8", 50: "#EAF3FA", 100: "#D3E6F5", 600: "#1F679F", 700: "#195482" },
        teal: { DEFAULT: "#20A48A", 50: "#E7F6F2", 100: "#CDEEE6", 600: "#1A8A74" },
        imaging: "#111C29",
        // theme-aware tokens (light portals vs dark research portal)
        canvas: v("canvas"),
        surface: v("surface"),
        surface2: v("surface2"),
        line: v("line"),
        ink: v("ink"),
        muted: v("muted"),
      },
      fontFamily: { sans: ["var(--font-inter)", "system-ui", "sans-serif"] },
      boxShadow: { card: "0 1px 2px rgba(16,24,40,.04), 0 1px 3px rgba(16,24,40,.06)" },
    },
  },
  plugins: [],
};
export default config;
