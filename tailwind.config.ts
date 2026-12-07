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
        brand: {
          50:  "#fff8f0",
          100: "#fff0e0",
          200: "#ffd6a5",
          300: "#ffb566",
          400: "#ff8c2a",
          500: "#f97316",   // 메인 오렌지
          600: "#ea6c0a",
          700: "#c2570a",
          800: "#9a4209",
          900: "#7c3508",
        },
      },
    },
  },
  plugins: [],
};

export default config;
