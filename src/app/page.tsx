import type { Metadata } from 'next';
import AvatarForgeLanding from '../pages/AvatarForgeLanding';
import { getMetadataForRoute, getConfigForRoute } from '@/lib/routing/route-utils';
import type { RouteSegmentConfig } from '@/types/next';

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

// Safely get route config with fallback
let routeConfig: Partial<RouteSegmentConfig>;
try {
  routeConfig = getConfigForRoute(routePath);
} catch (error) {
  console.error('[HomePage] Failed to get route config:', error);
  // Fallback config
  routeConfig = {
    dynamic: 'auto',
    revalidate: 3600,
    fetchCache: 'default-cache',
  };
}

export { metadata };

export const dynamic: RouteSegmentConfig['dynamic'] = routeConfig.dynamic;
export const revalidate: RouteSegmentConfig['revalidate'] = routeConfig.revalidate;
export const fetchCache: RouteSegmentConfig['fetchCache'] = routeConfig.fetchCache;

export default function HomePage() {
  return <AvatarForgeLanding />;
}