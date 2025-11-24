import type { Metadata } from 'next';
import AvatarForgeLanding from '../pages/AvatarForgeLanding';
import { pageMetadata } from '../lib/metadata';
import type { RouteSegmentConfig } from '@/types/next';

export const metadata: Metadata = {
  ...pageMetadata.home,
};

// Route segment config for homepage
export const dynamic: RouteSegmentConfig['dynamic'] = 'auto';
export const revalidate: RouteSegmentConfig['revalidate'] = 3600; // Revalidate every hour
export const fetchCache: RouteSegmentConfig['fetchCache'] = 'default-cache';

export default function HomePage() {
  return <AvatarForgeLanding />;
}

