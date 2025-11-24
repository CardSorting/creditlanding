import type { Metadata } from 'next';
import Support from '../../../pages/Support';
import { pageMetadata } from '@/lib/metadata';
import type { RouteSegmentConfig } from '@/types/next';

export const metadata: Metadata = {
  ...pageMetadata.support,
};

// Route segment config for support page
export const dynamic: RouteSegmentConfig['dynamic'] = 'auto';
export const revalidate: RouteSegmentConfig['revalidate'] = 3600; // Revalidate every hour

export default function SupportPage() {
  return <Support />;
}

