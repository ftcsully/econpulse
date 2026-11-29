import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/pages/**/*.{ts,tsx}", "./src/components/**/*.{ts,tsx}", "./src/app/**/*.{ts,tsx}"],
  theme: { extend: { colors: { ink: "#18201d", paper: "#f5f7f2", moss: "#275b4b", lime: "#d6ed72", line: "#dce4dc" }, fontFamily: { sans: ["var(--font-inter)"], display: ["var(--font-space-grotesk)"] } } },
  plugins: []
};
export default config;
