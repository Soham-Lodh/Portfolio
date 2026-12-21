module.exports = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: 'oklch(var(--obsidian) / <alpha-value>)',
        graphite: 'oklch(var(--graphite) / <alpha-value>)',
        elevated: 'oklch(var(--dark-slate) / <alpha-value>)',
        charcoal: 'oklch(var(--charcoal) / <alpha-value>)',
        accent: 'oklch(var(--periwinkle) / <alpha-value>)',
        lavender: 'oklch(var(--lavender) / <alpha-value>)',
        silver: 'oklch(var(--silver) / <alpha-value>)',
        pearl: 'oklch(var(--pearl) / <alpha-value>)',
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
