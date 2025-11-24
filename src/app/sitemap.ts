import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://galx.ai';

  // Public routes
  const publicRoutes = [
    '',
    '/privacy',
    '/terms',
    '/support',
    '/home',
    '/cardluxe',
  ];

  // Protected routes (optional - can be excluded or included with lower priority)
  const protectedRoutes = [
    '/marketplace',
    '/designer',
    '/avatarforge/create',
    '/drops',
    '/gallery',
  ];

  const routes: MetadataRoute.Sitemap = [
    // Homepage - highest priority
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    // Public pages
    ...publicRoutes.map((route): MetadataRoute.Sitemap[number] => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
      changeFrequency: route === '' ? 'daily' : 'weekly',
      priority: route === '' ? 1 : 0.8,
    })),
    // Protected pages - lower priority, less frequent updates
    ...protectedRoutes.map((route): MetadataRoute.Sitemap[number] => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.6,
    })),
  ];

  return routes;
}
