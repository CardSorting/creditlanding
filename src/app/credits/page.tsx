import type { Metadata } from 'next';
import { ProtectedRoute } from '../../components/ProtectedRoute';
import Credits from '../../pages/Credits';
import type { RouteSegmentConfig } from '@/types/next';

export const metadata: Metadata = {
  title: 'Credits | GALX',
  description: 'Purchase credits to create AI-generated designs and avatars.',
  robots: {
    index: false,
    follow: false,
  },
};

// Route segment config
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 0;
export const fetchCache: RouteSegmentConfig['fetchCache'] = 'default-no-store';

export default function CreditsPage() {
  return (
    <ProtectedRoute>
      <Credits />
    </ProtectedRoute>
  );
}

