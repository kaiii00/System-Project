/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkgray: "#2A2A2A",  // your logo gray
        logoRed: "#E63946",    // your logo red
        logoYellow: "#F1FA3C", // your logo yellow
      },
    },
  },
  plugins: [],
}
