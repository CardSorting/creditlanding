import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://galx.ai';

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/privacy',
          '/terms',
          '/support',
          '/home',
          '/cardluxe',
          '/marketplace',
          '/designer',
          '/avatarforge/create',
          '/drops',
        ],
        disallow: [
          '/admin',
          '/api',
          '/handler',
          '/sign-in',  // Auth pages - noindex
          '/sign-up',  // Auth pages - noindex
          '/cart',
          '/checkout',
          '/orders',
          '/gallery',
          '/credits',
        ],
      },
      {
        userAgent: 'Googlebot',
        allow: [
          '/',
          '/marketplace',
          '/designer',
          '/avatarforge/create',
          '/drops',
        ],
        disallow: [
          '/admin',
          '/api',
          '/handler',
          '/sign-in',  // Auth pages - noindex
          '/sign-up',  // Auth pages - noindex
          '/cart',
          '/checkout',
          '/orders',
          '/gallery',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

