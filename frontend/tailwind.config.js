/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "var(--primary)",
          hover: "var(--primary-hover)",
        },
        secondary: "var(--secondary)",
        tertiary: "var(--tertiary)",
        danger: "var(--danger)",
        inverted: "var(--inverted)",
        surface: "var(--surface)",
        "bg-neutral": "var(--bg-neutral)",
        "border-main": "var(--border)",
        "text-main": "var(--text-main)",
        "text-muted": "var(--text-muted)",
      },
      fontFamily: {
        heading: ["Public Sans", "sans-serif"],
        body: ["Public Sans", "sans-serif"],
        label: ["Work Sans", "sans-serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [],
};
