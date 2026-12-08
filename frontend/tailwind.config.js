/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17324d",
        navy: "#14324e",
        muted: "#6d8193",
        brand: {
          50: "#eff6fd",
          100: "#dcecf9",
          500: "#2874c8",
          600: "#185ba7",
        },
        mint: "#e6f5f0",
      },
      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        display: ["Manrope", "sans-serif"],
      },
      boxShadow: {
        card: "0 15px 40px rgba(27, 68, 105, .09)",
      },
    },
  },
  plugins: [],
};
