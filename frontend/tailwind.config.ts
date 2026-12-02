import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        sankofa: {
          navy: "#163A52",
          blue: "#0B6E88",
          red: "#E51C23",
          green: "#0B6E88",
          gold: "#E51C23",
          black: "#071514",
          cream: "#fbfaf5"
        }
      }
    }
  },
  plugins: []
};
export default config;
