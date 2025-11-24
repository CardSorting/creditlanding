/**
 * Generate Static Params for Seller Drops
 * 
 * Pre-renders popular seller pages at build time.
 * 
 * Note: Set dynamicParams = true to allow dynamic params not generated at build time.
 * This ensures all sellers are accessible, even if not pre-rendered.
 * 
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */

import { generateSellerParams, limitStaticParams } from '@/lib/generate-static-params';

export async function generateStaticParams() {
  // Generate params for popular/featured sellers
  const params = await generateSellerParams();
  
  // Limit to prevent excessive build times
  // Adjust maxParams based on your build time constraints
  return limitStaticParams(params, 20);
}

