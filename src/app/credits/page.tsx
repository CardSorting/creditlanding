import type { Metadata } from 'next';
import Credits from '../../pages/Credits';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const routePath = '/credits';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - using defaults that Next.js can statically analyze
export const dynamic = 'auto';
export const revalidate = 3600;
export const fetchCache = 'default-cache';

export default function CreditsPage() {
  return protectComponent(routePath, <Credits />);
}