import type { Config } from "tailwindcss";

const config: Config = {
  // CRITICAL: Ensure these paths match your folder structure exactly
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/**/*.{js,ts,jsx,tsx,mdx}", // Add this just in case you use a src folder
  ],
  theme: {
    extend: {
      colors: {
        // High-Definition Neon Colors
        "neon-cyan": "#06b6d4",
        "neon-fuchsia": "#d946ef",
        "obsidian": "#020203",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;