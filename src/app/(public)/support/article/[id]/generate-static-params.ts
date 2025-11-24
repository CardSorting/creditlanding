/**
 * Generate Static Params for Support Articles
 * 
 * Pre-renders all published article pages at build time.
 * Articles are a good candidate for static generation as they don't change frequently.
 * 
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */

import { generateArticleParams } from '@/lib/generate-static-params';

export async function generateStaticParams() {
  // Generate params for all published articles
  // Articles are typically stable, so we can pre-render all of them
  return await generateArticleParams();
}

