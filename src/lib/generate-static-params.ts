/**
 * Generate Static Params Utilities
 * 
 * Production-ready utilities for generating static params for Next.js dynamic routes.
 * Uses actual service functions from the codebase for reliable data fetching.
 * 
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */

import { fetchLiveDrops } from '../services/drops';
import { getArticles } from '../services/knowledgeBase';
import { apiGet } from '../utils/api';

/**
 * Generate static params for drop collection tokens
 * 
 * Fetches live drops and their tokens to pre-render popular token pages.
 * Limits to prevent excessive build times.
 */
export async function generateDropTokenParams(): Promise<Array<{ tokenId: string } & Record<string, string | string[]>>> {
  // Skip static generation during build if flag is set (faster builds)
  if (process.env.SKIP_STATIC_GENERATION === 'true') {
    return [];
  }

  try {
    // Fetch live drops (public endpoint, no auth required)
    const liveDrops = await fetchLiveDrops({ limit: 10, offset: 0 });
    
    if (!liveDrops || liveDrops.length === 0) {
      return [];
    }

    // Fetch tokens for each drop (limit to first 5 drops to prevent long build times)
    // Note: Token endpoints may require auth, so we use apiGet directly with skipAuth
    const tokenParams: Array<{ tokenId: string } & Record<string, string | string[]>> = [];
    
    for (const drop of liveDrops.slice(0, 5)) {
      try {
        // Try to fetch tokens for this drop (may require auth, so we skip auth for build-time)
        // If the endpoint requires auth, this will fail gracefully and we'll skip this drop
        const tokensResponse = await apiGet<{ tokens?: Array<{ id: string }> }>(
          `/api/v1/drops/${drop.id}/tokens?limit=10&offset=0`,
          { skipAuth: true }
        );
        
        if (tokensResponse?.tokens && tokensResponse.tokens.length > 0) {
          const tokens = tokensResponse.tokens.slice(0, 10); // Limit to 10 tokens per drop
          tokenParams.push(...tokens.map((token) => ({
            tokenId: token.id,
          })));
        }
      } catch (error) {
        // Skip this drop if token fetch fails (may require auth or not exist)
        // This is expected during build time - we'll rely on dynamic rendering for these
        continue;
      }
    }

    // Limit total params to prevent excessive build times
    return tokenParams.slice(0, 50);
  } catch (error) {
    console.warn('Error generating static params for drop tokens:', error);
    return [];
  }
}

/**
 * Generate static params for avatar gallery
 * 
 * Note: Avatar endpoints typically require authentication.
 * For static generation, we'll fetch from public marketplace listings if available,
 * or return empty array to allow dynamic rendering only.
 * 
 * In production, consider:
 * - Adding a public featured avatars endpoint
 * - Using ISR instead of static generation for avatars
 * - Pre-rendering only a small set of featured avatars
 */
export async function generateAvatarParams(): Promise<Array<{ id: string } & Record<string, string | string[]>>> {
  // Skip static generation during build if flag is set (faster builds)
  if (process.env.SKIP_STATIC_GENERATION === 'true') {
    return [];
  }

  try {
    // Try to fetch featured/popular avatars from marketplace if available
    try {
      // Attempt to fetch public avatar listings (if such an endpoint exists)
      const response = await apiGet<{ data?: Array<{ id: string; avatarId?: string }> }>(
        '/api/v1/avatar-marketplace/listings?featured=true&limit=50',
        { skipAuth: true }
      );

      const avatars = response?.data || [];
      
      return avatars
        .filter((avatar) => avatar.id || avatar.avatarId)
        .slice(0, 50)
        .map((avatar) => ({
          id: avatar.id || avatar.avatarId!,
        }));
    } catch (error) {
      // If no public endpoint exists, return empty array
      // This allows dynamic rendering for all avatars
      console.warn('No public avatar endpoint available for static generation, using dynamic rendering only');
      return [];
    }
  } catch (error) {
    console.warn('Error generating static params for avatars:', error);
    return [];
  }
}

/**
 * Generate static params for seller drops
 * 
 * Extracts seller IDs from live drops to pre-render seller pages.
 * Only includes sellers who have active drops.
 */
export async function generateSellerParams(): Promise<Array<{ sellerId: string } & Record<string, string | string[]>>> {
  // Skip static generation during build if flag is set (faster builds)
  if (process.env.SKIP_STATIC_GENERATION === 'true') {
    return [];
  }

  try {
    // Fetch live drops to get active sellers
    const liveDrops = await fetchLiveDrops({ limit: 50, offset: 0 });
    
    if (!liveDrops || liveDrops.length === 0) {
      return [];
    }

    // Extract unique seller IDs from drops
    const sellerIds = new Set<string>();
    
    for (const drop of liveDrops) {
      if (drop.seller_id) {
        sellerIds.add(drop.seller_id);
      }
    }

    // Convert to params array, limit to prevent excessive build times
    return Array.from(sellerIds)
      .slice(0, 20)
      .map((sellerId) => ({
        sellerId,
      }));
  } catch (error) {
    console.warn('Error generating static params for sellers:', error);
    return [];
  }
}

/**
 * Generate static params for support articles
 * 
 * Uses the actual knowledgeBase service to fetch all published articles.
 * Articles are ideal for static generation as they don't change frequently.
 */
export async function generateArticleParams(): Promise<Array<{ id: string } & Record<string, string | string[]>>> {
  // Skip static generation during build if flag is set (faster builds)
  if (process.env.SKIP_STATIC_GENERATION === 'true') {
    return [];
  }

  try {
    // Fetch all published articles using the actual service
    const articles = await getArticles(undefined, undefined);
    
    if (!articles || articles.length === 0) {
      return [];
    }

    // Filter to only published articles and map to params
    return articles
      .filter((article) => article.published !== false)
      .map((article) => ({
        id: article.id,
      }));
  } catch (error) {
    console.warn('Error generating static params for articles:', error);
    return [];
  }
}

/**
 * Helper: Limit static params to prevent excessive build times
 */
export async function generateStaticParamsWithFallback<T extends Record<string, string | string[]>>(
  fetcher: () => Promise<T[]>,
  fallback: T[] = []
): Promise<T[]> {
  try {
    return await fetcher();
  } catch (error) {
    console.warn('Error generating static params:', error);
    return fallback;
  }
}

/**
 * Helper: Limit static params to prevent excessive build times
 */
export function limitStaticParams<T extends Record<string, string | string[]>>(
  params: T[],
  maxParams: number = 100
): T[] {
  return params.slice(0, maxParams);
}
