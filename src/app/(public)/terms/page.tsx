import type { Metadata } from 'next';
import Terms from '../../../pages/Terms';
import { pageMetadata } from '@/lib/metadata';
import type { RouteSegmentConfig } from '@/types/next';

export const metadata: Metadata = {
  ...pageMetadata.terms,
};

// Route segment config for static page
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-static';
export const revalidate: RouteSegmentConfig['revalidate'] = false; // Static page, no revalidation needed

export default function TermsPage() {
  return <Terms />;
}

