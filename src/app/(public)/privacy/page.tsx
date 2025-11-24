import type { Metadata } from 'next';
import Privacy from '../../../pages/Privacy';
import { pageMetadata } from '@/lib/metadata';
import type { RouteSegmentConfig } from '@/types/next';

export const metadata: Metadata = {
  ...pageMetadata.privacy,
};

// Route segment config for static page
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-static';
export const revalidate: RouteSegmentConfig['revalidate'] = false; // Static page, no revalidation needed

export default function PrivacyPage() {
  return <Privacy />;
}

