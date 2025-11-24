/**
 * Recommendation Engine
 * 
 * Provides personalized listing recommendations using:
 * - Collaborative filtering (users with similar purchases)
 * - Content-based filtering (similar listings)
 * - Hybrid approach (combines both)
 */

import logger from '../../../shared/utils/logger';
import type { MarketplaceListingWithDesigns } from '../types';

/**
 * Recommendation result
 */
export interface ListingRecommendation {
  listing: MarketplaceListingWithDesigns;
  score: number;
  reason: string;
  type: 'collaborative' | 'content' | 'hybrid';
}

/**
 * User similarity data
 */
interface UserSimilarity {
  userId: string;
  similarity: number;
  commonPurchases: number;
}

/**
 * Recommendation Engine
 */
export class RecommendationEngine {
  // In-memory cache for recommendations
  private static recommendationCache = new Map<string, ListingRecommendation[]>();
  private static cacheTTL = 30 * 60 * 1000; // 30 minutes

  /**
   * Get hybrid recommendations (best approach)
   */
  static async getHybridRecommendations(
    userId: string,
    listingId?: string,
    limit: number = 10
  ): Promise<ListingRecommendation[]> {
    const cacheKey = `hybrid:${userId}:${listingId || 'none'}`;
    const cached = this.recommendationCache.get(cacheKey);
    if (cached) {
      return cached.slice(0, limit);
    }

    const [collaborative, contentBased] = await Promise.all([
      listingId ? [] : this.getCollaborativeRecommendations(userId, limit * 2),
      listingId ? this.getContentBasedRecommendations(listingId, limit * 2) : [],
    ]);

    // Combine and rank recommendations
    const combined = this.combineRecommendations(collaborative, contentBased);
    const result = combined.slice(0, limit);

    // Cache result
    this.recommendationCache.set(cacheKey, result);
    setTimeout(() => {
      this.recommendationCache.delete(cacheKey);
    }, this.cacheTTL);

    return result;
  }

  /**
   * Get collaborative filtering recommendations
   */
  static async getCollaborativeRecommendations(
    userId: string,
    limit: number = 10
  ): Promise<ListingRecommendation[]> {
    const { neonDatabase } = await import('../../../infrastructure/database/neonDatabase');
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database unavailable for collaborative recommendations', { userId });
      return [];
    }

    const client = await pool.connect();
    try {
      // Get current user's purchased listings
      const userPurchasesResult = await client.query(
        `SELECT listing_id FROM design_set_purchases WHERE buyer_id = $1`,
        [userId]
      );
      const userPurchasedListingIds = userPurchasesResult.rows.map(r => r.listing_id);

      if (userPurchasedListingIds.length === 0) {
        // No purchase history, return trending instead
        return this.getTrendingListings(limit);
      }

      // Find users with similar purchase history (Jaccard similarity)
      const similarUsersResult = await client.query(
        `WITH user_purchases AS (
          SELECT buyer_id, ARRAY_AGG(listing_id) as purchased_listings
          FROM design_set_purchases
          WHERE buyer_id != $1
          GROUP BY buyer_id
        ),
        current_user_purchases AS (
          SELECT ARRAY_AGG(listing_id) as purchased_listings
          FROM design_set_purchases
          WHERE buyer_id = $1
        )
        SELECT 
          up.buyer_id,
          (
            SELECT COUNT(*) FROM unnest(up.purchased_listings) AS listing_id
            WHERE listing_id = ANY((SELECT purchased_listings FROM current_user_purchases))
          )::float / 
          NULLIF(
            (SELECT COUNT(*) FROM unnest(up.purchased_listings || (SELECT purchased_listings FROM current_user_purchases)) AS listing_id),
            0
          ) as similarity
        FROM user_purchases up
        WHERE array_length(up.purchased_listings, 1) > 0
        ORDER BY similarity DESC
        LIMIT 20`,
        [userId]
      );

      if (similarUsersResult.rows.length === 0) {
        return [];
      }

      const similarUserIds = similarUsersResult.rows
        .filter(r => r.similarity > 0.1) // Minimum similarity threshold
        .map(r => r.buyer_id);

      if (similarUserIds.length === 0) {
        return [];
      }

      // Build similarity map for easier lookup
      const similarityMap = new Map<string, number>();
      for (const row of similarUsersResult.rows) {
        similarityMap.set(row.buyer_id, parseFloat(row.similarity || '0'));
      }

      // Get listings purchased by similar users but not by current user
      // Use a simpler query approach
      const recommendationsResult = await client.query(
        `SELECT 
          ml.id,
          COUNT(DISTINCT dsp.buyer_id) as purchase_count
        FROM design_set_purchases dsp
        INNER JOIN marketplace_listings ml ON ml.id = dsp.listing_id
        WHERE dsp.buyer_id = ANY($1::varchar[])
          AND dsp.listing_id != ALL($2::uuid[])
          AND ml.status = 'active'
          AND ml.deleted_at IS NULL
        GROUP BY ml.id
        ORDER BY purchase_count DESC
        LIMIT $3`,
        [similarUserIds, userPurchasedListingIds, limit]
      );

      // Fetch full listing details
      const listingIds = recommendationsResult.rows.map(r => r.id);
      if (listingIds.length === 0) {
        return [];
      }

      // Fetch full listing details by querying each listing
      const { ListingQueryService } = await import('./listingQueryService');
      const listingPromises = listingIds.map(id => 
        ListingQueryService.getListingById(id, undefined, client, false)
      );
      const listingResults = await Promise.all(listingPromises);
      const listings = listingResults.filter((l): l is MarketplaceListingWithDesigns => l !== null);

      // Map to recommendations, calculating similarity score
      return listings.map((listing) => {
        const rec = recommendationsResult.rows.find(r => r.id === listing.id);
        const purchaseCount = parseInt(rec?.purchase_count || '0', 10);
        // Calculate score based on purchase count and average similarity of purchasers
        const avgSimilarity = similarUsersResult.rows
          .filter(r => similarUserIds.includes(r.buyer_id))
          .reduce((sum, r) => sum + parseFloat(r.similarity || '0'), 0) / similarUserIds.length;
        const score = (avgSimilarity * 0.7 + Math.min(purchaseCount / 10, 1) * 0.3) * 100;
        
        return {
          listing,
          score,
          reason: `Purchased by ${purchaseCount} users with similar taste`,
          type: 'collaborative' as const,
        };
      }).sort((a, b) => b.score - a.score); // Sort by score
    } catch (error) {
      logger.error('Failed to get collaborative recommendations', {
        userId,
        error: error instanceof Error ? error.message : String(error),
      });
      return [];
    } finally {
      client.release();
    }
  }

  /**
   * Get content-based recommendations
   */
  static async getContentBasedRecommendations(
    listingId: string,
    limit: number = 10
  ): Promise<ListingRecommendation[]> {
    const { neonDatabase } = await import('../../../infrastructure/database/neonDatabase');
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database unavailable for content-based recommendations', { listingId });
      return [];
    }

    const client = await pool.connect();
    try {
      // Get source listing details
      const sourceListingResult = await client.query(
        `SELECT 
          ml.*,
          ARRAY_AGG(t.name) FILTER (WHERE t.name IS NOT NULL) as tag_names
        FROM marketplace_listings ml
        LEFT JOIN listing_tags lt ON lt.listing_id = ml.id
        LEFT JOIN tags t ON t.id = lt.tag_id
        WHERE ml.id = $1 AND ml.deleted_at IS NULL
        GROUP BY ml.id`,
        [listingId]
      );

      if (sourceListingResult.rows.length === 0) {
        return [];
      }

      const sourceListing = sourceListingResult.rows[0];
      const sourceTags = sourceListing.tag_names || [];
      const sourcePrice = sourceListing.price_credits;
      const sourceSellerId = sourceListing.seller_id;
      const priceRange = {
        min: Math.max(0, sourcePrice * 0.5),
        max: sourcePrice * 2,
      };

      // Find similar listings based on tags, price, and seller
      const similarListingsResult = await client.query(
        `WITH source_tags AS (
          SELECT ARRAY_AGG(t.name) as tag_names
          FROM listing_tags lt
          INNER JOIN tags t ON t.id = lt.tag_id
          WHERE lt.listing_id = $1
        ),
        candidate_listings AS (
          SELECT 
            ml.*,
            ARRAY_AGG(t.name) FILTER (WHERE t.name IS NOT NULL) as tag_names,
            (
              SELECT COUNT(*) FROM unnest(ARRAY_AGG(t.name)) AS tag_name
              WHERE tag_name = ANY((SELECT tag_names FROM source_tags))
            )::float / NULLIF(array_length(ARRAY_AGG(t.name), 1), 0) as tag_similarity,
            CASE 
              WHEN ml.seller_id = $2 THEN 0.3
              ELSE 0
            END as seller_bonus,
            CASE
              WHEN ml.price_credits BETWEEN $3 AND $4 THEN 0.2
              WHEN ml.price_credits BETWEEN $5 AND $6 THEN 0.1
              ELSE 0
            END as price_similarity
          FROM marketplace_listings ml
          LEFT JOIN listing_tags lt ON lt.listing_id = ml.id
          LEFT JOIN tags t ON t.id = lt.tag_id
          WHERE ml.id != $1
            AND ml.status = 'active'
            AND ml.deleted_at IS NULL
          GROUP BY ml.id
          HAVING (
            SELECT COUNT(*) FROM unnest(ARRAY_AGG(t.name)) AS tag_name
            WHERE tag_name = ANY((SELECT tag_names FROM source_tags))
          ) > 0
        )
        SELECT 
          id,
          tag_similarity,
          seller_bonus,
          price_similarity,
          (tag_similarity + seller_bonus + price_similarity) as total_score
        FROM candidate_listings
        ORDER BY total_score DESC, total_sales DESC
        LIMIT $7`,
        [
          listingId,
          sourceSellerId,
          priceRange.min,
          priceRange.max,
          sourcePrice * 0.7,
          sourcePrice * 1.5,
          limit,
        ]
      );

      const similarListingIds = similarListingsResult.rows.map(r => r.id);
      if (similarListingIds.length === 0) {
        return [];
      }

      // Fetch full listing details by querying each listing
      const { ListingQueryService } = await import('./listingQueryService');
      const listingPromises = similarListingIds.map(id => 
        ListingQueryService.getListingById(id, undefined, client, false)
      );
      const listingResults = await Promise.all(listingPromises);
      const listings = listingResults.filter((l): l is MarketplaceListingWithDesigns => l !== null);

      // Map to recommendations
      return listings.map((listing) => {
        const rec = similarListingsResult.rows.find(r => r.id === listing.id);
        const reasons: string[] = [];
        if (rec?.tag_similarity && rec.tag_similarity > 0) {
          reasons.push('similar tags');
        }
        if (rec?.seller_bonus && rec.seller_bonus > 0) {
          reasons.push('same seller');
        }
        if (rec?.price_similarity && rec.price_similarity > 0) {
          reasons.push('similar price');
        }

        return {
          listing,
          score: (rec?.total_score || 0) * 100,
          reason: reasons.length > 0 ? `Similar: ${reasons.join(', ')}` : 'Similar listing',
          type: 'content' as const,
        };
      });
    } catch (error) {
      logger.error('Failed to get content-based recommendations', {
        listingId,
        error: error instanceof Error ? error.message : String(error),
      });
      return [];
    } finally {
      client.release();
    }
  }

  /**
   * Combine collaborative and content-based recommendations
   */
  private static combineRecommendations(
    collaborative: ListingRecommendation[],
    contentBased: ListingRecommendation[]
  ): ListingRecommendation[] {
    const combined = new Map<string, ListingRecommendation>();

    // Add collaborative recommendations (weight: 0.6)
    for (const rec of collaborative) {
      const existing = combined.get(rec.listing.id);
      if (existing) {
        existing.score = existing.score * 0.6 + rec.score * 0.6;
        existing.type = 'hybrid';
        existing.reason = `${existing.reason}, ${rec.reason}`;
      } else {
        combined.set(rec.listing.id, {
          ...rec,
          score: rec.score * 0.6,
        });
      }
    }

    // Add content-based recommendations (weight: 0.4)
    for (const rec of contentBased) {
      const existing = combined.get(rec.listing.id);
      if (existing) {
        existing.score = existing.score + rec.score * 0.4;
        existing.type = 'hybrid';
        existing.reason = `${existing.reason}, ${rec.reason}`;
      } else {
        combined.set(rec.listing.id, {
          ...rec,
          score: rec.score * 0.4,
        });
      }
    }

    // Sort by score
    return Array.from(combined.values()).sort((a, b) => b.score - a.score);
  }

  /**
   * Get trending listings (popular right now)
   */
  static async getTrendingListings(
    limit: number = 10
  ): Promise<ListingRecommendation[]> {
    const { neonDatabase } = await import('../../../infrastructure/database/neonDatabase');
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database unavailable for trending listings');
      return [];
    }

    const client = await pool.connect();
    try {
      const now = new Date();
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      // Calculate trending score based on recent sales velocity
      const trendingResult = await client.query(
        `WITH recent_sales AS (
          SELECT 
            listing_id,
            COUNT(*) as sales_count,
            MAX(created_at) as last_sale
          FROM design_set_purchases
          WHERE created_at >= $1
          GROUP BY listing_id
        )
        SELECT 
          ml.id,
          COALESCE(rs.sales_count, 0) as recent_sales,
          ml.total_sales,
          EXTRACT(EPOCH FROM ($2 - COALESCE(rs.last_sale, ml.created_at))) / 86400 as days_since_last_sale,
          (
            COALESCE(rs.sales_count, 0) * 10 + 
            ml.total_sales * 0.1 +
            CASE WHEN rs.last_sale IS NOT NULL THEN 5 ELSE 0 END -
            LEAST(EXTRACT(EPOCH FROM ($2 - COALESCE(rs.last_sale, ml.created_at))) / 86400, 7) * 0.5
          ) as trending_score
        FROM marketplace_listings ml
        LEFT JOIN recent_sales rs ON rs.listing_id = ml.id
        WHERE ml.status = 'active'
          AND ml.deleted_at IS NULL
        ORDER BY trending_score DESC
        LIMIT $3`,
        [sevenDaysAgo, now, limit]
      );

      const trendingListingIds = trendingResult.rows.map(r => r.id);
      if (trendingListingIds.length === 0) {
        return [];
      }

      // Fetch full listing details by querying each listing
      const { ListingQueryService } = await import('./listingQueryService');
      const listingPromises = trendingListingIds.map(id => 
        ListingQueryService.getListingById(id, undefined, client, false)
      );
      const listingResults = await Promise.all(listingPromises);
      const listings = listingResults.filter((l): l is MarketplaceListingWithDesigns => l !== null);

      // Map to recommendations
      return listings.map((listing) => {
        const rec = trendingResult.rows.find(r => r.id === listing.id);
        return {
          listing,
          score: rec?.trending_score || 0,
          reason: `Trending: ${rec?.recent_sales || 0} sales in last 7 days`,
          type: 'content' as const,
        };
      });
    } catch (error) {
      logger.error('Failed to get trending listings', {
        error: error instanceof Error ? error.message : String(error),
      });
      return [];
    } finally {
      client.release();
    }
  }

  /**
   * Get personalized recommendations based on user preferences
   */
  static async getPersonalizedRecommendations(
    userId: string,
    preferences: {
      tags?: string[];
      priceRange?: { min: number; max: number };
      sellers?: string[];
    },
    limit: number = 10
  ): Promise<ListingRecommendation[]> {
    const { neonDatabase } = await import('../../../infrastructure/database/neonDatabase');
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database unavailable for personalized recommendations', { userId });
      return [];
    }

    const client = await pool.connect();
    try {
      const conditions: string[] = ['ml.status = $1', 'ml.deleted_at IS NULL'];
      const values: any[] = ['active'];
      let paramIndex = 2;

      // Filter by tags
      if (preferences.tags && preferences.tags.length > 0) {
        values.push(preferences.tags);
        conditions.push(`EXISTS (
          SELECT 1 FROM listing_tags lt
          INNER JOIN tags t ON t.id = lt.tag_id
          WHERE lt.listing_id = ml.id
            AND t.name = ANY($${paramIndex}::varchar[])
        )`);
        paramIndex++;
      }

      // Filter by price range
      if (preferences.priceRange) {
        values.push(preferences.priceRange.min);
        values.push(preferences.priceRange.max);
        conditions.push(`ml.price_credits BETWEEN $${paramIndex} AND $${paramIndex + 1}`);
        paramIndex += 2;
      }

      // Filter by sellers
      if (preferences.sellers && preferences.sellers.length > 0) {
        values.push(preferences.sellers);
        conditions.push(`ml.seller_id = ANY($${paramIndex}::varchar[])`);
        paramIndex++;
      }

      // Exclude already purchased listings
      const userPurchasesResult = await client.query(
        `SELECT listing_id FROM design_set_purchases WHERE buyer_id = $1`,
        [userId]
      );
      const purchasedListingIds = userPurchasesResult.rows.map(r => r.listing_id);
      if (purchasedListingIds.length > 0) {
        values.push(purchasedListingIds);
        conditions.push(`ml.id != ALL($${paramIndex}::uuid[])`);
        paramIndex++;
      }

      // Get user's purchase history for ranking
      const userHistoryResult = await client.query(
        `SELECT 
          AVG(ml.price_credits) as avg_price,
          ARRAY_AGG(DISTINCT t.name) FILTER (WHERE t.name IS NOT NULL) as preferred_tags,
          ARRAY_AGG(DISTINCT ml.seller_id) FILTER (WHERE ml.seller_id IS NOT NULL) as preferred_sellers
        FROM design_set_purchases dsp
        INNER JOIN marketplace_listings ml ON ml.id = dsp.listing_id
        LEFT JOIN listing_tags lt ON lt.listing_id = ml.id
        LEFT JOIN tags t ON t.id = lt.tag_id
        WHERE dsp.buyer_id = $1
        GROUP BY dsp.buyer_id`,
        [userId]
      );
      const userHistory = userHistoryResult.rows[0] || {};
      const preferredTags = userHistory.preferred_tags || [];
      const preferredSellers = userHistory.preferred_sellers || [];
      const avgPrice = parseFloat(userHistory.avg_price || '0');

      // Build ranking query
      let rankingConditions = '';
      const rankingValues: any[] = [];
      let rankingParamIndex = paramIndex;

      if (preferredSellers.length > 0) {
        rankingValues.push(preferredSellers);
        rankingConditions += `CASE WHEN ml.seller_id = ANY($${rankingParamIndex}::varchar[]) THEN 0.3 ELSE 0 END + `;
        rankingParamIndex++;
      } else {
        rankingConditions += '0 + ';
      }

      if (preferredTags.length > 0) {
        rankingValues.push(preferredTags);
        rankingConditions += `CASE WHEN EXISTS (
          SELECT 1 FROM listing_tags lt
          INNER JOIN tags t ON t.id = lt.tag_id
          WHERE lt.listing_id = ml.id
            AND t.name = ANY($${rankingParamIndex}::varchar[])
        ) THEN 0.2 ELSE 0 END + `;
        rankingParamIndex++;
      } else {
        rankingConditions += '0 + ';
      }

      if (avgPrice > 0) {
        rankingValues.push(avgPrice * 0.7, avgPrice * 1.5);
        rankingConditions += `CASE WHEN ml.price_credits BETWEEN $${rankingParamIndex} AND $${rankingParamIndex + 1} THEN 0.1 ELSE 0 END + `;
        rankingParamIndex += 2;
      } else {
        rankingConditions += '0 + ';
      }

      rankingConditions += 'ml.total_sales * 0.01 as recommendation_score';

      const query = `
        SELECT 
          ml.id,
          ${rankingConditions}
        FROM marketplace_listings ml
        WHERE ${conditions.join(' AND ')}
        ORDER BY recommendation_score DESC, ml.total_sales DESC, ml.created_at DESC
        LIMIT $${rankingParamIndex}`;

      const allValues = [...values, ...rankingValues, limit];
      const result = await client.query(query, allValues);

      const listingIds = result.rows.map(r => r.id);
      if (listingIds.length === 0) {
        return [];
      }

      // Fetch full listing details by querying each listing
      const { ListingQueryService } = await import('./listingQueryService');
      const listingPromises = listingIds.map(id => 
        ListingQueryService.getListingById(id, undefined, client, false)
      );
      const listingResults = await Promise.all(listingPromises);
      const listings = listingResults.filter((l): l is MarketplaceListingWithDesigns => l !== null);

      // Map to recommendations
      return listings.map((listing) => {
        const rec = result.rows.find(r => r.id === listing.id);
        const reasons: string[] = [];
        if (preferences.tags && preferences.tags.length > 0) {
          reasons.push('matching tags');
        }
        if (preferences.priceRange) {
          reasons.push('price range');
        }
        if (preferences.sellers && preferences.sellers.length > 0) {
          reasons.push('preferred sellers');
        }
        
        return {
          listing,
          score: parseFloat(rec?.recommendation_score || '0') * 100,
          reason: reasons.length > 0 
            ? `Personalized: ${reasons.join(', ')}`
            : 'Personalized based on your preferences',
          type: 'content' as const,
        };
      });
    } catch (error) {
      logger.error('Failed to get personalized recommendations', {
        userId,
        error: error instanceof Error ? error.message : String(error),
      });
      return [];
    } finally {
      client.release();
    }
  }

  /**
   * Clear recommendation cache
   */
  static clearCache(): void {
    this.recommendationCache.clear();
  }

  /**
   * Get cache statistics
   */
  static getCacheStats(): {
    size: number;
    keys: string[];
  } {
    return {
      size: this.recommendationCache.size,
      keys: Array.from(this.recommendationCache.keys()),
    };
  }
}

