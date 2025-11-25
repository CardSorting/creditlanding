import type { Metadata } from 'next';
import PersonalGallery from '@/components/pages/PersonalGallery';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

const routePath = '/gallery';

export const metadata: Metadata = getMetadataForRoute(routePath);

// Route segment config - force dynamic rendering because page uses useAuth
export const dynamic = 'force-dynamic';

export default function GalleryPage() {
  return protectComponent(routePath, <PersonalGallery />);
}