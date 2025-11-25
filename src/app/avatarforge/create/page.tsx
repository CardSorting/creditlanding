import type { Metadata } from 'next';
import AvatarForge from '@/components/pages/AvatarForge';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const routePath = '/avatarforge/create';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - using defaults that Next.js can statically analyze
export const dynamic = 'auto';
export const revalidate = 3600;
export const fetchCache = 'default-cache';

export default function AvatarForgePage() {
  return protectComponent(routePath, <AvatarForge />);
}