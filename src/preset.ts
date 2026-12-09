const preset = {
  darkMode: 'class' as const,
  theme: {
    extend: {
      colors: {
        label: 'var(--lg-label)',
        'secondary-label': 'var(--lg-secondary)',
        'tertiary-label': 'var(--lg-tertiary)',
        // The accent follows --lg-accent: a ThemeProvider or data-accent scope recolours these.
        accent: 'var(--lg-accent-ui)',
        'accent-text': 'var(--lg-accent-text)',
        'accent-fill': 'var(--lg-blue-fill)',
        'accent-on': 'var(--lg-accent-on)',
        'accent-hover': 'var(--lg-accent-hover)',
        'accent-pressed': 'var(--lg-accent-pressed)',
        'accent-subtle': 'var(--lg-accent-subtle)',
        'accent-border': 'var(--lg-accent-border)',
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
