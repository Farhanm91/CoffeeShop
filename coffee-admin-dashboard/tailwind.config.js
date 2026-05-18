/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        coffee: {
          black: '#0C0F14',
          charcoal: '#141921',
          surface: '#21262E',
          muted: '#252A32',
          gold: '#D9A441',
          amber: '#D17842',
          cream: '#F7E7C6',
        },
      },
      boxShadow: {
        gold: '0 18px 40px rgba(217, 164, 65, 0.12)',
        panel: '0 18px 50px rgba(0, 0, 0, 0.32)',
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
