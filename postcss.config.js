export default {
  plugins: {
    '@tailwindcss/postcss': {
      // Suppress Tailwind warnings
      // Note: Tailwind CSS v4 may show warnings for unused classes
      // Set TAILWIND_SUPPRESS_WARNINGS=true to suppress via environment variable
    },
    autoprefixer: {},
  },
}

