import type { Metadata } from 'next';
import dynamicImport from 'next/dynamic';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';
import type { AsyncPageProps } from '@/types/next';

const AvatarDetail = dynamicImport(() => import('../../../../pages/AvatarDetail'), {
  ssr: false,
});

interface AvatarDetailParams extends Record<string, string | string[]> {
  id: string;
}

const routePath = '/gallery/avatar/[id]';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';
export const dynamicParams = true;

export default async function AvatarDetailPage({ params }: AsyncPageProps<AvatarDetailParams>) {
  const resolvedParams = await params;
  const { id } = resolvedParams;
  return protectComponent(routePath, <AvatarDetail id={id} />);
}