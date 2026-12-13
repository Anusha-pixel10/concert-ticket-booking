/** @type {import('tailwindcss').Config} */
const serif = ['Tinos', '"Times New Roman"', 'Times', 'serif']

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        fg: '#FFFFFF', // main text on dark
        muted: '#B9B9C2', // secondary text
        line: '#34343A', // borders and dividers
        surface: '#0C0C0E', // panels, modals
        raised: '#1A1A1E', // inputs, table headers
        crimson: { DEFAULT: '#D7263D', dark: '#B51D31', light: '#FF5468', tint: '#3A1218' },
        danger: { DEFAULT: '#FF7A8A', tint: '#3A1218' },
        go: { DEFAULT: '#4ADE9A', tint: '#0F2E22' },
      },
      fontFamily: { display: serif, sans: serif },
      keyframes: {
        'modal-in': { from: { opacity: '0', transform: 'translateY(14px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'toast-in': { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: { 'modal-in': 'modal-in 180ms ease-out', 'toast-in': 'toast-in 160ms ease-out' },
    },
  },
  plugins: [],
}
