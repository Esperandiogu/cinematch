/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        netflix: "#E50914",
        prime: "#00A8E1",
        disney: "#113CCF",
        hbo: "#9900FF",
        crunchy: "#F47521",
        dark: "#0f172a",
        card: "#1e293b",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
