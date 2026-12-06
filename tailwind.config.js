/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./constants/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#FF7F50", // Saffron / Bhagwa
        "background-dark": "#121212",
        "surface-dark": "#1E1E1E",
        "accent-gold": "#FFD700",
      },
    },
  },
  plugins: [],
};
