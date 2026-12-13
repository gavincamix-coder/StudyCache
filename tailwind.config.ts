import type { Config } from "tailwindcss";
const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: {
    colors: { ink: "#14213d", mint: "#c9f4e7", paper: "#fffaf0" },
    boxShadow: { glass: "0 12px 40px rgba(20,33,61,.08)" }
  }},
  plugins: []
};
export default config;
