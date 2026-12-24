module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: 'rgb(var(--obsidian) / <alpha-value>)',
        graphite: 'rgb(var(--graphite) / <alpha-value>)',
        elevated: 'rgb(var(--dark-slate) / <alpha-value>)',
        charcoal: 'rgb(var(--charcoal) / <alpha-value>)',
        accent: 'rgb(var(--porcelain) / <alpha-value>)',
        infrared: 'rgb(var(--infrared) / <alpha-value>)',
        palladium: 'rgb(var(--palladium) / <alpha-value>)',
        silver: 'rgb(var(--silver) / <alpha-value>)',
        pearl: 'rgb(var(--pearl) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['Space Grotesk Variable', 'sans-serif'],
        playfair: ['Playfair Display', 'serif'],
      },
      fontSize: {
        xs: '11px',
        sm: '13px',
        base: '14px',
        lg: '15px',
        xl: '16px',
        '2xl': '18px',
        '3xl': '20px',
        '4xl': '24px',
        '5xl': '28px',
        '6xl': '32px',
        '7xl': '40px',
        '8xl': '48px',
        '9xl': '72px',
      },
      spacing: {
        'safe-top': 'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
      },
      backdropBlur: {
        xs: '2px',
        sm: '4px',
      },
    },
  },
  plugins: [],
};
