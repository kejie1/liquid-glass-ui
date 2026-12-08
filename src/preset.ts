const preset = {
  darkMode: 'class' as const,
  theme: {
    extend: {
      colors: {
        label: 'var(--lg-label)',
        'secondary-label': 'var(--lg-secondary)',
        'tertiary-label': 'var(--lg-tertiary)',
        accent: 'var(--lg-blue)',
        'accent-fill': 'var(--lg-blue-fill)',
        danger: 'var(--lg-red)',
        success: 'var(--lg-green)',
        canvas: 'var(--lg-bg)',
        separator: 'var(--lg-separator)',
      },
      borderRadius: {
        field: 'var(--lg-radius-field)',
        card: 'var(--lg-radius-card)',
        sheet: 'var(--lg-radius-sheet)',
        menu: 'var(--lg-radius-menu)',
      },
      boxShadow: {
        glass: 'var(--lg-shadow)',
        float: 'var(--lg-shadow-float)',
      },
      fontFamily: {
        sans: ['var(--lg-font)'],
      },
    },
  },
}

export default preset
