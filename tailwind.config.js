/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'zinc-750': '#323232',
      },
      animation: {
        'bounce': 'bounce 0.8s infinite',
      }
    },
  },
  plugins: [],
}
