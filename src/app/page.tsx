import type { Metadata } from 'next';
import AvatarForgeLanding from '@/components/pages/AvatarForgeLanding';
import { getMetadataForRoute } from '@/lib/routing/route-utils';

const routePath = '/';

// Safely get metadata with fallback
let metadata: Metadata;
try {
  metadata = getMetadataForRoute(routePath);
} catch (error) {
  console.error('[HomePage] Failed to get route metadata:', error);
  // Fallback metadata
  metadata = {
    title: 'GALX - Avatar Forge',
    description: 'Create and customize your avatar',
  };
}

export { metadata };

// Route segment config - using defaults that Next.js can statically analyze
// Runtime config values are not statically analyzable, so we use sensible defaults
export const dynamic = 'auto';
export const revalidate = 3600;
export const fetchCache = 'default-cache';

export default function HomePage() {
  return <AvatarForgeLanding />;
}