/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Cairo', 'Segoe UI', 'Tahoma', 'Arial', 'sans-serif'],
      },
      colors: {
        primary: '#2563EB',
        'primary-hover': '#1D4ED8',
        'primary-light': '#EFF6FF',
        success: '#10B981',
        'success-light': '#ECFDF5',
        warning: '#F59E0B',
        'warning-light': '#FFFBEB',
        danger: '#EF4444',
        'danger-light': '#FEF2F2',
        purple: '#7C3AED',
        'purple-light': '#F5F3FF',
      },
      backgroundColor: {
        bg: 'var(--color-bg)',
        card: 'var(--color-card)',
        sidebar: 'var(--color-sidebar)',
      },
      textColor: {
        text: 'var(--color-text)',
        'text-secondary': 'var(--color-text-secondary)',
      },
      borderColor: {
        border: 'var(--color-border)',
      },
      borderRadius: {
        '2xl': '16px',
        xl: '12px',
      },
    },
  },
  plugins: [],
}
