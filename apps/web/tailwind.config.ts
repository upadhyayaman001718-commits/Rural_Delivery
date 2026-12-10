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
        forest: {
          DEFAULT: "#123B32",
          dark: "#0B2D26",
          sage: "#E8F0EA",
        },
        warm: "#F7F8F5",
        amber: {
          DEFAULT: "#E9A23B",
        },
        primary: "#1E2925",
        muted: "#75817A",
        border: "#E5EAE5",
      },
    },
  },
  plugins: [],
};
export default config;
