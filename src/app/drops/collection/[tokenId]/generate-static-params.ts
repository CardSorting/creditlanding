/**
 * Generate Static Params for Drop Collection Tokens
 * 
 * Pre-renders popular/featured token pages at build time.
 * 
 * Note: Set dynamicParams = true to allow dynamic params not generated at build time.
 * This ensures all tokens are accessible, even if not pre-rendered.
 * 
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */

import { generateDropTokenParams, limitStaticParams } from '@/lib/generate-static-params';

export async function generateStaticParams() {
  // Generate params for featured/popular tokens
  const params = await generateDropTokenParams();
  
  // Limit to prevent excessive build times
  // Adjust maxParams based on your build time constraints
  return limitStaticParams(params, 50);
}

