/** @type {import('tailwindcss').Config} */
export default {
  // Suppress warnings: Set VITE_SUPPRESS_TAILWIND_WARNINGS=true to suppress build warnings
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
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
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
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
        'grid-slate-100': "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32' width='32' height='32' fill='none' stroke='rgb(241 245 249 / 0.5)'%3e%3cpath d='M0 .5H31.5V32'/%3e%3c/svg%3e\")",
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
        'float-subtle': 'floatSubtle 6s ease-in-out infinite',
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
        'blob': 'blob 10s infinite',
        'aurora': 'aurora 20s linear infinite',
        'grain': 'grain 8s steps(10) infinite',
        'fade-in-up': 'fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in': 'fadeIn 0.8s ease-out forwards',
        'marquee': 'marquee 30s linear infinite',
        'pulse-ring': 'pulseRing 3s cubic-bezier(0.215, 0.61, 0.355, 1) infinite',
        'gradient': 'gradient 8s ease infinite',
        'scale-in': 'scaleIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        'confetti': 'confetti 3s ease-out forwards',
        'float-random': 'floatRandom 4s ease-in-out infinite',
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
        'blob': {
          '0%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -50px) scale(1.1)' },
          '66%': { transform: 'translate(-20px, 20px) scale(0.9)' },
          '100%': { transform: 'translate(0px, 0px) scale(1)' },
        },
        'aurora': {
          '0%': { backgroundPosition: '50% 50%, 50% 50%' },
          '50%': { backgroundPosition: '100% 50%, 0% 50%' },
          '100%': { backgroundPosition: '50% 50%, 50% 50%' },
        },
        'grain': {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '10%': { transform: 'translate(-5%, -10%)' },
          '20%': { transform: 'translate(-15%, 5%)' },
          '30%': { transform: 'translate(7%, -25%)' },
          '40%': { transform: 'translate(-5%, 25%)' },
          '50%': { transform: 'translate(-15%, 10%)' },
          '60%': { transform: 'translate(15%, 0%)' },
          '70%': { transform: 'translate(0%, 15%)' },
          '80%': { transform: 'translate(3%, 35%)' },
          '90%': { transform: 'translate(-10%, 10%)' },
        },
        'fadeInUp': {
          '0%': { opacity: '0', transform: 'translateY(40px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fadeInUpInitial': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'marquee': {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-reverse': {
          '0%': { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0%)' },
        },
        'pulseRing': {
          '0%': { transform: 'scale(0.8)', opacity: '0.5' },
          '100%': { transform: 'scale(1.3)', opacity: '0' },
        },
        'gradient': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'scaleIn': {
          '0%': { transform: 'scale(0)', opacity: '0' },
          '50%': { transform: 'scale(1.1)', opacity: '0.8' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'confetti': {
          '0%': { transform: 'translateY(0) rotate(0deg)', opacity: '1' },
          '100%': { transform: 'translateY(100vh) rotate(720deg)', opacity: '0' },
        },
        'floatRandom': {
          '0%, 100%': { transform: 'translate(0, 0) rotate(0deg)', opacity: '0.6' },
          '25%': { transform: 'translate(10px, -20px) rotate(90deg)', opacity: '1' },
          '50%': { transform: 'translate(-15px, -40px) rotate(180deg)', opacity: '0.8' },
          '75%': { transform: 'translate(5px, -30px) rotate(270deg)', opacity: '1' },
        },
        'floatSubtle': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      perspective: {
        '1000': '1000px',
      },
    },
  },
  plugins: [
    function({ addUtilities, addComponents, theme }) {
      addUtilities({
        '.preserve-3d': {
          'transform-style': 'preserve-3d',
        },
        '.bg-aurora': {
          background: `
            radial-gradient(at 0% 0%, rgba(56, 189, 248, 0.15) 0px, transparent 50%),
            radial-gradient(at 100% 0%, rgba(168, 85, 247, 0.15) 0px, transparent 50%),
            radial-gradient(at 100% 100%, rgba(56, 189, 248, 0.15) 0px, transparent 50%),
            radial-gradient(at 0% 100%, rgba(168, 85, 247, 0.15) 0px, transparent 50%)
          `,
          'background-size': '100% 100%',
          animation: 'aurora 15s ease infinite alternate',
        },
        '.bg-grain': {
          position: 'fixed',
          top: '0',
          left: '0',
          width: '100%',
          height: '100%',
          'pointer-events': 'none',
          'z-index': '-5',
          opacity: '0.03',
          'background-image': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='1'/%3E%3C/svg%3E\")",
          animation: 'grain 1s steps(5) infinite',
        },
      });
      addComponents({
        '.animation-delay-100': { 'animation-delay': '100ms' },
        '.animation-delay-200': { 'animation-delay': '200ms' },
        '.animation-delay-300': { 'animation-delay': '300ms' },
        '.animation-delay-500': { 'animation-delay': '500ms' },
        '.animation-delay-700': { 'animation-delay': '700ms' },
        '.animation-delay-1000': { 'animation-delay': '1000ms' },
        '.animation-delay-2000': { 'animation-delay': '2000ms' },
      });
    },
  ],
}

