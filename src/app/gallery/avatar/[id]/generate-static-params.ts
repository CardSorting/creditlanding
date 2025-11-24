/**
 * Generate Static Params for Avatar Gallery
 * 
 * Pre-renders featured avatar pages at build time.
 * 
 * Note: Set dynamicParams = true to allow dynamic params not generated at build time.
 * This ensures all avatars are accessible, even if not pre-rendered.
 * 
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */

import { generateAvatarParams, limitStaticParams } from '@/lib/generate-static-params';

export async function generateStaticParams() {
  // Generate params for featured avatars
  const params = await generateAvatarParams();
  
  // Limit to prevent excessive build times
  return limitStaticParams(params, 50);
}

