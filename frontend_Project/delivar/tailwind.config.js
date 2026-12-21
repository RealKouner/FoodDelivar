/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
  extend: {
    fontFamily: {
      sans: ["var(--font-phetsarath)", "sans-serif"],
    },
  },
},
  plugins: [],
}


