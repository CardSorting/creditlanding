import type { Metadata } from 'next';
import Terms from '@/components/pages/Terms';
import { getMetadataForRoute } from '@/lib/routing/route-utils';

const routePath = '/terms';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - using defaults that Next.js can statically analyze
export const dynamic = 'auto';
export const revalidate = 3600;

export default function TermsPage() {
  return <Terms />;
}