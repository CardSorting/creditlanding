import type { Metadata } from 'next';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { Providers } from './providers';
import '../styles-minimal.css';

export const metadata: Metadata = {
  title: 'GALX | AI Graphic Designer - Create Designs That Become Physical Products',
  description: 'Your AI graphic designer that brings digital creations to life as physical products. Generate studio-quality avatars and designs in seconds using Gemini AI—choose from 50+ art styles spanning cyberpunk neon to Renaissance elegance. Apply your AI-generated graphics to premium credit card decals with holographic foils, matte textures, and precision patterns. Sell your designs in our marketplace, launch exclusive drops, and watch your digital graphics become tangible products shipped worldwide. GALX: Where AI graphic design meets physical craftsmanship—from imagination to reality.',
  keywords: 'AI graphic designer, AI designer, avatar creator, AI avatar generator, credit card skins, vinyl decals, card designer, AI design, Gemini AI, marketplace, digital art, physical products, holographic foils, NFT drops, design marketplace, creative platform, AI art generator',
  authors: [{ name: 'GALX' }],
  openGraph: {
    title: 'GALX | AI Graphic Designer - Create Designs That Become Physical Products',
    description: 'Your AI graphic designer that brings digital creations to life as physical products. Generate avatars and designs in seconds, apply to premium card decals, and sell in our marketplace. Join thousands of creators transforming AI graphics into reality.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'GALX | AI Graphic Designer',
    description: 'Your AI graphic designer. Create avatars & designs in seconds, apply to premium card decals, bring digital graphics to life as physical products.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Manrope:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="loaded">
        <ErrorBoundary>
          <Providers>
            {children}
          </Providers>
        </ErrorBoundary>
      </body>
    </html>
  );
}

