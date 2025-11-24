import { Space_Grotesk, Manrope } from 'next/font/google';

/**
 * Optimized font loading using Next.js font optimization
 * Automatically self-hosts fonts and optimizes loading
 */
export const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
  preload: true,
});

export const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-manrope',
  display: 'swap',
  preload: true,
});

