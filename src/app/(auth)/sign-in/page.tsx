import type { Metadata } from 'next';
import SignInPage from '@/components/pages/SignInPage';
import { getMetadataForRoute } from '@/lib/routing/route-utils';

const routePath = '/sign-in';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function SignInPageRoute() {
  return <SignInPage />;
}
