/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'pipe-navy': '#0B3142',
        'aqua': '#1C8C94',
        'aqua-light': '#2FB3BC',
        'leak-amber': '#E8A33D',
        'repair-green': '#2E9E6B',
        'mist': '#F4F8F8',
        ink: '#1F2933',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
