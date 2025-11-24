import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'GALX - AI Graphic Designer',
    short_name: 'GALX',
    description: 'Your AI graphic designer that brings digital creations to life as physical products.',
    start_url: '/',
    display: 'standalone',
    background_color: '#030510',
    theme_color: '#6366f1',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}

