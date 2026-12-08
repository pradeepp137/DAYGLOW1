import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        dayglow: {
          yellow: "#FFD633",
          cream: "#FFFDF5",
          ink: "#222222",
          muted: "#6B6B6B",
          line: "#EDEADF",
          soft: "#FFF3C2"
        }
      },
      boxShadow: {
        glow: "0 18px 60px rgba(34, 34, 34, 0.07)",
        "glow-lg": "0 26px 80px rgba(34, 34, 34, 0.11)"
      },
      borderRadius: {
        xl2: "1.25rem",
        xl3: "1.5rem"
      }
    }
  },
  plugins: []
};

export default config;
