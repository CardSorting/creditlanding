import type { Metadata } from 'next';
import Privacy from '@/components/pages/Privacy';
import { getMetadataForRoute } from '@/lib/routing/route-utils';

const routePath = '/privacy';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - using defaults that Next.js can statically analyze
export const dynamic = 'auto';
export const revalidate = 3600;

export default function PrivacyPage() {
  return <Privacy />;
}