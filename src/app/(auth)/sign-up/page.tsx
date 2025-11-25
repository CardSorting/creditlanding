import type { Metadata } from 'next';
import SignUpPage from '../../../pages/SignUpPage';
import { getMetadataForRoute } from '@/lib/routing/route-utils';

const routePath = '/sign-up';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function SignUpPageRoute() {
  return <SignUpPage />;
}
