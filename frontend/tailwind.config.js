/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        task: {
          green: '#10B981',
          red: '#EF4444',
          gray: '#9CA3AF',
          default: '#3B82F6'
        }
      }
    },
  },
  plugins: [],
}
