/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f7fbff",
          100: "#e8f4ff",
          200: "#c7e6ff",
          300: "#93d2ff",
          400: "#4fb7ff",
          500: "#129bff",
          600: "#0c7ed1",
          700: "#0a5e9d",
          800: "#0b446d",
          900: "#0b3356",
        },
      },
    },
  },
  plugins: [],
};

