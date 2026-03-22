/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    screens: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
    },
    extend: {
      fontFamily: {
        heading: ['Poppins', 'sans-serif'],
        body:    ['Inter', 'sans-serif'],
      },
      colors: {
        primary:        '#0f172a',
        secondary:      '#475569',
        accent:         '#2563EB',
        'accent-hover': '#1D4ED8',
        'accent-light': '#EFF6FF',
        bg:             '#f8fafc',
        border:         '#e2e8f0',
        muted:          '#94a3b8',
        success:        '#16a34a',
        warning:        '#d97706',
        danger:         '#dc2626',
      },
      maxWidth: {
        site: '1280px',
      },
      boxShadow: {
        card:         '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        'card-hover': '0 8px 30px rgba(0,0,0,0.12)',
        nav:          '0 1px 4px rgba(0,0,0,0.08)',
        modal:        '0 20px 60px rgba(0,0,0,0.18)',
        input:        '0 0 0 3px rgba(37,99,235,0.12)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      spacing: {
        18: '4.5rem',
        22: '5.5rem',
      },
      transitionDuration: {
        150: '150ms',
        250: '250ms',
      },
      zIndex: {
        60: '60',
        70: '70',
      },
    },
  },
  plugins: [],
}
