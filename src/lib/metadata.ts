import type { Metadata } from 'next';

/**
 * Shared metadata configuration for GALX
 * Provides consistent metadata across the application
 */

const siteConfig = {
  name: 'GALX',
  description: 'Your AI graphic designer that brings digital creations to life as physical products.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://galx.ai',
  ogImage: '/og-image.jpg',
  twitterHandle: '@galx',
};

/**
 * Generate default metadata for pages
 */
export function generateMetadata({
  title,
  description,
  keywords,
  noindex = false,
}: {
  title: string;
  description?: string;
  keywords?: string[];
  noindex?: boolean;
}): Metadata {
  const fullTitle = title.includes('GALX') ? title : `${title} | GALX`;
  
  return {
    title: fullTitle,
    description: description || siteConfig.description,
    keywords: keywords || [],
    robots: noindex
      ? {
          index: false,
          follow: false,
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: siteConfig.url,
      siteName: siteConfig.name,
      title: fullTitle,
      description: description || siteConfig.description,
      images: [
        {
          url: siteConfig.ogImage,
          width: 1200,
          height: 630,
          alt: siteConfig.name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: description || siteConfig.description,
      creator: siteConfig.twitterHandle,
    },
    alternates: {
      canonical: siteConfig.url,
    },
  };
}

/**
 * Page-specific metadata generators
 */
export const pageMetadata = {
  home: generateMetadata({
    title: 'GALX | AI Graphic Designer - Create Designs That Become Physical Products',
    description: 'Your AI graphic designer that brings digital creations to life as physical products. Generate studio-quality avatars and designs in seconds using Gemini AI.',
    keywords: ['AI graphic designer', 'AI designer', 'avatar creator', 'AI avatar generator'],
  }),

  signIn: generateMetadata({
    title: 'Sign In',
    description: 'Sign in to your GALX account to access your designs, marketplace, and more.',
    noindex: true,
  }),

  signUp: generateMetadata({
    title: 'Sign Up',
    description: 'Create your GALX account to start creating AI-powered designs and selling in our marketplace.',
    noindex: true,
  }),

  marketplace: generateMetadata({
    title: 'Marketplace',
    description: 'Browse and purchase AI-generated designs, avatars, and card decals from talented creators.',
    keywords: ['marketplace', 'designs', 'avatars', 'card decals'],
  }),

  designer: generateMetadata({
    title: 'Card Designer',
    description: 'Design custom credit card decals with AI-generated graphics and premium finishes.',
    keywords: ['card designer', 'credit card skins', 'custom decals'],
  }),

  avatarForge: generateMetadata({
    title: 'Avatar Forge',
    description: 'Create stunning AI-generated avatars in seconds using advanced AI technology.',
    keywords: ['avatar creator', 'AI avatar', 'avatar generator'],
  }),

  gallery: generateMetadata({
    title: 'My Gallery',
    description: 'View and manage your AI-generated designs and avatars.',
    noindex: true,
  }),

  admin: generateMetadata({
    title: 'Admin Dashboard',
    description: 'Administrative dashboard for managing GALX platform.',
    noindex: true,
  }),

  privacy: generateMetadata({
    title: 'Privacy Policy',
    description: 'Read GALX privacy policy to understand how we collect, use, and protect your personal information.',
  }),

  terms: generateMetadata({
    title: 'Terms of Service',
    description: 'Read GALX terms of service to understand the rules and guidelines for using our platform.',
  }),

  support: generateMetadata({
    title: 'Support',
    description: 'Get help and support for GALX. Browse our knowledge base, FAQs, and contact our support team.',
  }),

  drops: generateMetadata({
    title: 'Drops',
    description: 'Browse exclusive NFT drops and collections. Discover limited edition digital collectibles.',
    keywords: ['drops', 'NFT', 'collections', 'digital collectibles'],
  }),

  dropsCreate: generateMetadata({
    title: 'Create Drop',
    description: 'Create and launch your own NFT drop collection on GALX.',
    noindex: true,
  }),

  dropsMarketplace: generateMetadata({
    title: 'Drops Marketplace',
    description: 'Browse and trade NFT drops in the secondary marketplace.',
    keywords: ['drops marketplace', 'NFT marketplace', 'secondary market'],
  }),

  seller: generateMetadata({
    title: 'Seller Dashboard',
    description: 'Manage your listings, sales, and earnings on GALX marketplace.',
    noindex: true,
  }),

  avatarMarketplace: generateMetadata({
    title: 'Avatar Marketplace',
    description: 'Browse and purchase AI-generated avatars from talented creators.',
    keywords: ['avatar marketplace', 'AI avatars', 'avatar gallery'],
  }),

  cart: generateMetadata({
    title: 'Shopping Cart',
    description: 'Review your selected items before checkout.',
    noindex: true,
  }),

  checkout: generateMetadata({
    title: 'Checkout',
    description: 'Complete your purchase and get your designs delivered.',
    noindex: true,
  }),

  credits: generateMetadata({
    title: 'Credits',
    description: 'Manage your GALX credits and view your transaction history.',
    noindex: true,
  }),

  orders: generateMetadata({
    title: 'My Orders',
    description: 'View and track your orders and purchases.',
    noindex: true,
  }),
};

