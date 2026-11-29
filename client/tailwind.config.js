/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#08132B',
          900: '#0B1B3D',
          800: '#132957',
          700: '#1E3A73',
          600: '#334155',
          500: '#475569',
          400: '#64748B',
          200: '#CBD5E1',
          100: '#E2E8F0',
          50: '#F4F7FB',
        },
        brand: {
          blue: '#2563EB',
          'blue-dark': '#1D4ED8',
          purple: '#6D28D9',
          'purple-light': '#7C3AED',
          indigo: '#4F46E5',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 4px 24px -4px rgba(11, 27, 61, 0.08), 0 1px 3px rgba(11, 27, 61, 0.04)',
        elevated: '0 20px 48px -12px rgba(11, 27, 61, 0.14), 0 4px 12px rgba(11, 27, 61, 0.05)',
      },
      animation: {
        'marquee-left': 'marquee-left var(--marquee-duration, 35s) linear infinite',
        'marquee-right': 'marquee-right var(--marquee-duration, 35s) linear infinite',
      },
      keyframes: {
        'marquee-left': {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-right': {
          '0%': { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0%)' },
        },
      },
    },
  },
  plugins: [],
};
