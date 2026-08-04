import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        booker: {
          blue: '#164BDB',
          navy: '#14213D',
          red: '#EC1555',
          green: '#00A65A',
          softblue: '#EEF3FF',
          softgreen: '#EAF8F0',
          white: '#FCFCFA',
          charcoal: '#252936',
          grey: '#697386',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '1.25rem',
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(20, 33, 61, 0.18)',
      },
    },
  },
  plugins: [],
};

export default config;
