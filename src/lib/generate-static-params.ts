/**
 * Generate Static Params Utilities
 * 
 * Provides utilities and examples for generating static params for Next.js dynamic routes.
 * Use generateStaticParams to pre-render pages at build time for better performance.
 * 
 * @see https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */

/**
 * Example: Generate static params for drop collection tokens
 * 
 * Note: This is an example. In practice, you may want to:
 * - Only pre-render popular/featured tokens
 * - Limit the number of pre-rendered pages
 * - Use ISR instead for frequently changing data
 */
export async function generateDropTokenParams(): Promise<Array<{ tokenId: string } & Record<string, string | string[]>>> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000';
    
    // Fetch featured/popular tokens (limit to reasonable number for build time)
    const response = await fetch(`${apiUrl}/api/v1/drops/collection?limit=100&offset=0`, {
      // Use cache for build-time fetching
      next: { revalidate: 3600 }, // Revalidate every hour
    });

    if (!response.ok) {
      console.warn('Failed to fetch tokens for static generation');
      return [];
    }

    const data = await response.json();
    const tokens = data?.data?.tokens || data?.tokens || [];

    // Return params for static generation
    return tokens.slice(0, 50).map((token: any) => ({
      tokenId: token.id || token.tokenId,
    }));
  } catch (error) {
    console.warn('Error generating static params for drop tokens:', error);
    return [];
  }
}

/**
 * Example: Generate static params for avatar gallery
 * 
 * Note: Similar considerations apply - limit to featured/popular avatars
 */
export async function generateAvatarParams(): Promise<Array<{ id: string } & Record<string, string | string[]>>> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000';
    
    // Fetch featured avatars (limit for build time)
    const response = await fetch(`${apiUrl}/api/v1/gemini/avatars?limit=50&offset=0&featured=true`, {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      console.warn('Failed to fetch avatars for static generation');
      return [];
    }

    const data = await response.json();
    const avatars = data?.data?.avatars || data?.avatars || [];

    return avatars.map((avatar: any) => ({
      id: avatar.id || avatar.avatarId,
    }));
  } catch (error) {
    console.warn('Error generating static params for avatars:', error);
    return [];
  }
}

/**
 * Example: Generate static params for seller drops
 * 
 * Note: Only pre-render for known/popular sellers
 */
export async function generateSellerParams(): Promise<Array<{ sellerId: string } & Record<string, string | string[]>>> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000';
    
    // Fetch popular sellers (if such an endpoint exists)
    // This is a placeholder - adjust based on your API
    const response = await fetch(`${apiUrl}/api/v1/sellers/popular?limit=20`, {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      console.warn('Failed to fetch sellers for static generation');
      return [];
    }

    const data = await response.json();
    const sellers = data?.data?.sellers || data?.sellers || [];

    return sellers.map((seller: any) => ({
      sellerId: seller.id || seller.userId,
    }));
  } catch (error) {
    console.warn('Error generating static params for sellers:', error);
    return [];
  }
}

/**
 * Example: Generate static params for support articles
 * 
 * This is a good candidate for static generation as articles don't change frequently
 */
export async function generateArticleParams(): Promise<Array<{ id: string } & Record<string, string | string[]>>> {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000';
    
    // Fetch all published articles
    const response = await fetch(`${apiUrl}/api/v1/support/articles?published=true`, {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      console.warn('Failed to fetch articles for static generation');
      return [];
    }

    const data = await response.json();
    const articles = data?.data?.articles || data?.articles || [];

    return articles.map((article: any) => ({
      id: article.id || article.articleId,
    }));
  } catch (error) {
    console.warn('Error generating static params for articles:', error);
    return [];
  }
}

/**
 * Helper: Generate static params with error handling and fallback
 */
export async function generateStaticParamsWithFallback<T extends Record<string, string>>(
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
export function limitStaticParams<T extends Record<string, string>>(
  params: T[],
  maxParams: number = 100
): T[] {
  return params.slice(0, maxParams);
}

