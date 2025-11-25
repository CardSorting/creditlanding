import type { Metadata } from 'next';
import Support from '@/components/pages/Support';
import { getMetadataForRoute } from '@/lib/routing/route-utils';

const routePath = '/support';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - using defaults that Next.js can statically analyze
export const dynamic = 'auto';
export const revalidate = 3600;

export default function SupportPage() {
  return <Support />;
}