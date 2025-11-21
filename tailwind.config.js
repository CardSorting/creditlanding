/** @type {import('tailwindcss').Config} */
export default {
  // Suppress warnings: Set VITE_SUPPRESS_TAILWIND_WARNINGS=true to suppress build warnings
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
        sora: ['Sora', 'sans-serif'],
      },
      colors: {
        slate: {
          850: '#1e293b',
          900: '#0f172a',
          950: '#020617',
        },
        bg: '#030510',
        surface: 'rgba(255, 255, 255, 0.04)',
        'surface-strong': 'rgba(255, 255, 255, 0.08)',
        text: '#f2f5ff',
        muted: '#9fb3c9',
        accent: '#7ce7c6',
        'accent-2': '#f6c27b',
        'accent-3': '#8fa7ff',
        border: 'rgba(255, 255, 255, 0.12)',
        grid: 'rgba(255, 255, 255, 0.06)',
        panel: 'rgba(255, 255, 255, 0.04)',
        'panel-strong': 'rgba(255, 255, 255, 0.08)',
      },
      boxShadow: {
        'custom': '0 28px 120px rgba(0, 0, 0, 0.5)',
        'glow': '0 20px 85px rgba(124, 231, 198, 0.14)',
      },
      backgroundImage: {
        'grid-white': "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' width='32' height='32' fill='none' stroke='rgb(255 255 255 / 0.03)'%3e%3cpath d='M0 .5H31.5V32'/%3e%3c/svg%3e\")",
        'noise': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.05'/%3E%3C/svg%3E\")",
        'gradient-primary': 'linear-gradient(135deg, #5ad1f5 0%, #66d9f0 25%, #7ce7c6 50%, #87e5d0 65%, #8fa7ff 100%)',
        'gradient-secondary': 'linear-gradient(135deg, #7ce7c6 0%, #82e4c8 25%, #8fa7ff 50%, #9ab0ff 65%, #f6c27b 100%)',
        'gradient-accent': 'linear-gradient(135deg, rgba(124, 231, 198, 0.2) 0%, rgba(124, 231, 198, 0.15) 35%, rgba(143, 167, 255, 0.2) 50%, rgba(143, 167, 255, 0.15) 75%, rgba(246, 194, 123, 0.15) 100%)',
      },
      animation: {
        'pulse-fast': 'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'zoom-in': 'zoom-in 0.6s ease-out forwards',
        'scan': 'scan 3s linear infinite',
        'spin-slow': 'spin 8s linear infinite',
        'spin-reverse': 'spin-reverse 10s linear infinite',
        'spin-slow-reverse': 'spin-reverse 15s linear infinite',
        'float': 'float 10s ease-in-out infinite',
        'float-delayed': 'float 12s ease-in-out infinite 5s',
        'shimmer': 'shimmer 2s linear infinite',
        'tilt': 'tilt 10s infinite linear',
        'meteor': 'meteor 5s linear infinite',
        'text-shimmer': 'text-shimmer 2.5s ease-out infinite alternate',
        'flash': 'flash 1s ease-out forwards',
        'glitch': 'glitch 0.3s cubic-bezier(.25, .46, .45, .94) both infinite',
        'rise': 'rise 4s infinite ease-in',
        'orbit-x': 'orbit-x 5s linear infinite',
        'orbit-y': 'orbit-y 7s linear infinite',
        'materialize': 'materialize 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards',
        'border-beam': 'border-beam 3s linear infinite',
        'fadeIn': 'fadeIn 0.2s ease-out forwards',
      },
      keyframes: {
        'zoom-in': {
          '0%': { transform: 'scale(0.92)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'scan': {
          '0%': { top: '-20%', opacity: '0' },
          '20%': { opacity: '1' },
          '80%': { opacity: '1' },
          '100%': { top: '120%', opacity: '0' },
        },
        'spin-reverse': {
          'to': { transform: 'rotate(-360deg)' }
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0) scale(1)' },
          '50%': { transform: 'translateY(-20px) scale(1.02)' },
        },
        'shimmer': {
          'from': { backgroundPosition: '0 0' },
          'to': { backgroundPosition: '-200% 0' },
        },
        'meteor': {
          '0%': { transform: 'rotate(215deg) translateX(0)', opacity: '1' },
          '70%': { opacity: '1' },
          '100%': { transform: 'rotate(215deg) translateX(-500px)', opacity: '0' },
        },
        'text-shimmer': {
          '0%': { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '100% 50%' },
        },
        'flash': {
          '0%': { opacity: '1' },
          '100%': { opacity: '0', visibility: 'hidden' },
        },
        'glitch': {
          '0%': { transform: 'translate(0)' },
          '20%': { transform: 'translate(-2px, 2px)' },
          '40%': { transform: 'translate(-2px, -2px)' },
          '60%': { transform: 'translate(2px, 2px)' },
          '80%': { transform: 'translate(2px, -2px)' },
          '100%': { transform: 'translate(0)' },
        },
        'rise': {
          '0%': { transform: 'translateY(0) scale(0.5)', opacity: '0' },
          '50%': { opacity: '0.8' },
          '100%': { transform: 'translateY(-100px) scale(0)', opacity: '0' },
        },
        'orbit-x': {
          '0%': { transform: 'rotateX(0deg) rotateZ(0deg)' },
          '100%': { transform: 'rotateX(360deg) rotateZ(360deg)' },
        },
        'orbit-y': {
          '0%': { transform: 'rotateY(0deg) rotateZ(0deg)' },
          '100%': { transform: 'rotateY(360deg) rotateZ(360deg)' },
        },
        'materialize': {
          '0%': { transform: 'scale(0.8) translateY(20px)', opacity: '0', filter: 'blur(10px)' },
          '100%': { transform: 'scale(1) translateY(0)', opacity: '1', filter: 'blur(0)' },
        },
        'border-beam': {
          '100%': { offsetDistance: '100%' },
        },
        'fadeIn': {
          'from': { opacity: '0', transform: 'translateX(-8px)' },
          'to': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      perspective: {
        '1000': '1000px',
      },
    },
  },
  plugins: [
    function({ addUtilities }) {
      addUtilities({
        '.preserve-3d': {
          'transform-style': 'preserve-3d',
        },
      });
    },
  ],
}

