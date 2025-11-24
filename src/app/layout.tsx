import type { Metadata } from 'next';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { Providers } from './providers';
import { spaceGrotesk, manrope } from '../lib/fonts';
import { pageMetadata } from '../lib/metadata';
import '../styles-minimal.css';

export const metadata: Metadata = {
  ...pageMetadata.home,
  // Override with more detailed description for root
  description: 'Your AI graphic designer that brings digital creations to life as physical products. Generate studio-quality avatars and designs in seconds using Gemini AI—choose from 50+ art styles spanning cyberpunk neon to Renaissance elegance. Apply your AI-generated graphics to premium credit card decals with holographic foils, matte textures, and precision patterns. Sell your designs in our marketplace, launch exclusive drops, and watch your digital graphics become tangible products shipped worldwide. GALX: Where AI graphic design meets physical craftsmanship—from imagination to reality.',
  keywords: ['AI graphic designer', 'AI designer', 'avatar creator', 'AI avatar generator', 'credit card skins', 'vinyl decals', 'card designer', 'AI design', 'Gemini AI', 'marketplace', 'digital art', 'physical products', 'holographic foils', 'NFT drops', 'design marketplace', 'creative platform', 'AI art generator'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${manrope.variable}`} suppressHydrationWarning>
      <body className={`loaded ${spaceGrotesk.className}`}>
        <ErrorBoundary>
          <Providers>
            {children}
          </Providers>
        </ErrorBoundary>
      </body>
    </html>
  );
}

