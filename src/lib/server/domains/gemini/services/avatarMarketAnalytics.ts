/**
 * Avatar Market Analytics Service
 * 
 * Provides market insights, analytics, and trading data for the avatar marketplace
 * Inspired by OpenSea, Rarible, and traditional e-commerce analytics
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

export interface MarketStats {
  totalListings: number;
  activeListings: number;
  totalVolume: number; // Total sales volume
  totalSales: number;
  averagePrice: number;
  floorPrice: number; // Lowest active listing price
  ceilingPrice: number; // Highest active listing price
  medianPrice: number;
  volume24h: number;
  volume7d: number;
  volume30d: number;
  sales24h: number;
  sales7d: number;
  sales30d: number;
  averagePrice24h: number;
  averagePrice7d: number;
  averagePrice30d: number;
}

export interface PriceHistory {
  date: string;
  price: number;
  volume: number;
  sales: number;
  floorPrice: number;
  averagePrice: number;
}

export interface TrendingAvatar {
  listingId: string;
  avatarId: string;
  title: string;
  priceCredits: number;
  salesCount: number;
  viewsCount: number; // If we add view tracking
  salesVelocity: number; // Sales per day
  priceChange24h: number; // Percentage change
  volume24h: number;
  trendingScore: number; // Calculated trending metric
}

export interface MarketInsights {
  stats: MarketStats;
  trending: TrendingAvatar[];
  topMovers: {
    gainers: Array<{ listingId: string; priceChange: number; percentage: number }>;
    decliners: Array<{ listingId: string; priceChange: number; percentage: number }>;
  };
  priceHistory: PriceHistory[];
  collectionStats?: {
    byAttributionType: Record<string, { count: number; avgPrice: number; volume: number }>;
    byStyle: Record<string, { count: number; avgPrice: number; volume: number }>;
  };
}

export class AvatarMarketAnalytics {
  /**
   * Get comprehensive market statistics
   */
  static async getMarketStats(): Promise<MarketStats> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    try {
      // Get overall stats
      const overallStats = await pool.query<{
        total_listings: string;
        active_listings: string;
        total_volume: string;
        total_sales: string;
        avg_price: string;
        floor_price: string;
        ceiling_price: string;
        median_price: string;
      }>(
        `SELECT 
          COUNT(DISTINCT al.id) as total_listings,
          COUNT(DISTINCT CASE WHEN al.status = 'active' THEN al.id END) as active_listings,
          COALESCE(SUM(ap.credits_spent), 0)::bigint as total_volume,
          COUNT(DISTINCT ap.id) as total_sales,
          COALESCE(AVG(ap.credits_spent), 0)::numeric as avg_price,
          COALESCE(MIN(CASE WHEN al.status = 'active' THEN al.price_credits END), 0)::bigint as floor_price,
          COALESCE(MAX(CASE WHEN al.status = 'active' THEN al.price_credits END), 0)::bigint as ceiling_price,
          COALESCE(
            PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY al.price_credits) FILTER (WHERE al.status = 'active'),
            0
          )::bigint as median_price
         FROM avatar_listings al
         LEFT JOIN avatar_purchases ap ON ap.listing_id = al.id`
      );

      const stats = overallStats.rows[0];

      // Get 24h stats
      const stats24h = await pool.query<{
        volume: string;
        sales: string;
        avg_price: string;
      }>(
        `SELECT 
          COALESCE(SUM(ap.credits_spent), 0)::bigint as volume,
          COUNT(DISTINCT ap.id) as sales,
          COALESCE(AVG(ap.credits_spent), 0)::numeric as avg_price
         FROM avatar_purchases ap
         WHERE ap.created_at >= NOW() - INTERVAL '24 hours'`
      );

      // Get 7d stats
      const stats7d = await pool.query<{
        volume: string;
        sales: string;
        avg_price: string;
      }>(
        `SELECT 
          COALESCE(SUM(ap.credits_spent), 0)::bigint as volume,
          COUNT(DISTINCT ap.id) as sales,
          COALESCE(AVG(ap.credits_spent), 0)::numeric as avg_price
         FROM avatar_purchases ap
         WHERE ap.created_at >= NOW() - INTERVAL '7 days'`
      );

      // Get 30d stats
      const stats30d = await pool.query<{
        volume: string;
        sales: string;
        avg_price: string;
      }>(
        `SELECT 
          COALESCE(SUM(ap.credits_spent), 0)::bigint as volume,
          COUNT(DISTINCT ap.id) as sales,
          COALESCE(AVG(ap.credits_spent), 0)::numeric as avg_price
         FROM avatar_purchases ap
         WHERE ap.created_at >= NOW() - INTERVAL '30 days'`
      );

      const stats24hData = stats24h.rows[0];
      const stats7dData = stats7d.rows[0];
      const stats30dData = stats30d.rows[0];

      return {
        totalListings: parseInt(stats.total_listings, 10),
        activeListings: parseInt(stats.active_listings, 10),
        totalVolume: parseInt(stats.total_volume, 10),
        totalSales: parseInt(stats.total_sales, 10),
        averagePrice: Math.round(parseFloat(stats.avg_price)),
        floorPrice: parseInt(stats.floor_price, 10),
        ceilingPrice: parseInt(stats.ceiling_price, 10),
        medianPrice: parseInt(stats.median_price, 10),
        volume24h: parseInt(stats24hData.volume, 10),
        volume7d: parseInt(stats7dData.volume, 10),
        volume30d: parseInt(stats30dData.volume, 10),
        sales24h: parseInt(stats24hData.sales, 10),
        sales7d: parseInt(stats7dData.sales, 10),
        sales30d: parseInt(stats30dData.sales, 10),
        averagePrice24h: Math.round(parseFloat(stats24hData.avg_price)),
        averagePrice7d: Math.round(parseFloat(stats7dData.avg_price)),
        averagePrice30d: Math.round(parseFloat(stats30dData.avg_price)),
      };
    } catch (error: any) {
      logger.error('Failed to get market stats', { error: error?.message });
      throw new InternalServerError('Failed to fetch market statistics');
    }
  }

  /**
   * Get price history for market analysis
   */
  static async getPriceHistory(days: number = 30): Promise<PriceHistory[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    try {
      const result = await pool.query<{
        date: Date;
        price: string;
        volume: string;
        sales: string;
        floor_price: string;
        avg_price: string;
      }>(
        `SELECT 
          DATE(ap.created_at) as date,
          COALESCE(AVG(ap.credits_spent), 0)::numeric as price,
          COALESCE(SUM(ap.credits_spent), 0)::bigint as volume,
          COUNT(DISTINCT ap.id) as sales,
          COALESCE(MIN(al.price_credits) FILTER (WHERE al.status = 'active'), 0)::bigint as floor_price,
          COALESCE(AVG(ap.credits_spent), 0)::numeric as avg_price
         FROM avatar_purchases ap
         LEFT JOIN avatar_listings al ON al.id = ap.listing_id
         WHERE ap.created_at >= NOW() - INTERVAL '${days} days'
         GROUP BY DATE(ap.created_at)
         ORDER BY date ASC`
      );

      return result.rows.map(row => ({
        date: row.date.toISOString().split('T')[0],
        price: Math.round(parseFloat(row.price)),
        volume: parseInt(row.volume, 10),
        sales: parseInt(row.sales, 10),
        floorPrice: parseInt(row.floor_price, 10),
        averagePrice: Math.round(parseFloat(row.avg_price)),
      }));
    } catch (error: any) {
      logger.error('Failed to get price history', { error: error?.message });
      throw new InternalServerError('Failed to fetch price history');
    }
  }

  /**
   * Get trending avatars based on sales velocity and recent activity
   */
  static async getTrendingAvatars(limit: number = 10): Promise<TrendingAvatar[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    try {
      // Calculate trending score based on:
      // - Sales velocity (sales per day in last 7 days)
      // - Recent price changes
      // - Total sales count
      const result = await pool.query<{
        listing_id: string;
        avatar_id: string;
        title: string;
        price_credits: number;
        sales_count: string;
        sales_7d: string;
        volume_24h: string;
        price_change: string;
      }>(
        `SELECT 
          al.id as listing_id,
          al.avatar_id,
          al.title,
          al.price_credits,
          COUNT(DISTINCT ap.id) as sales_count,
          COUNT(DISTINCT CASE WHEN ap.created_at >= NOW() - INTERVAL '7 days' THEN ap.id END) as sales_7d,
          COALESCE(SUM(ap.credits_spent) FILTER (WHERE ap.created_at >= NOW() - INTERVAL '24 hours'), 0)::bigint as volume_24h,
          COALESCE(
            (
              SELECT AVG(ap2.credits_spent)
              FROM avatar_purchases ap2
              WHERE ap2.listing_id = al.id
                AND ap2.created_at >= NOW() - INTERVAL '24 hours'
            ) - al.price_credits,
            0
          )::numeric as price_change
         FROM avatar_listings al
         LEFT JOIN avatar_purchases ap ON ap.listing_id = al.id
         WHERE al.status = 'active'
         GROUP BY al.id, al.avatar_id, al.title, al.price_credits
         HAVING COUNT(DISTINCT ap.id) > 0 OR COUNT(DISTINCT CASE WHEN ap.created_at >= NOW() - INTERVAL '7 days' THEN ap.id END) > 0
         ORDER BY 
           (COUNT(DISTINCT CASE WHEN ap.created_at >= NOW() - INTERVAL '7 days' THEN ap.id END)::numeric / 7.0) DESC,
           COUNT(DISTINCT ap.id) DESC
         LIMIT $1`,
        [limit]
      );

      return result.rows.map(row => {
        const sales7d = parseInt(row.sales_7d, 10);
        const salesCount = parseInt(row.sales_count, 10);
        const salesVelocity = sales7d / 7.0; // Sales per day
        const priceChange = parseFloat(row.price_change);
        const priceChange24h = row.price_credits > 0 
          ? (priceChange / row.price_credits) * 100 
          : 0;

        // Trending score: weighted combination of factors
        const trendingScore = 
          (salesVelocity * 0.4) +
          (salesCount * 0.2) +
          (Math.abs(priceChange24h) * 0.2) +
          (parseInt(row.volume_24h, 10) / 1000 * 0.2);

        return {
          listingId: row.listing_id,
          avatarId: row.avatar_id,
          title: row.title,
          priceCredits: row.price_credits,
          salesCount,
          viewsCount: 0, // TODO: Add view tracking
          salesVelocity,
          priceChange24h,
          volume24h: parseInt(row.volume_24h, 10),
          trendingScore,
        };
      });
    } catch (error: any) {
      logger.error('Failed to get trending avatars', { error: error?.message });
      throw new InternalServerError('Failed to fetch trending avatars');
    }
  }

  /**
   * Get top movers (gainers and decliners)
   */
  static async getTopMovers(limit: number = 5): Promise<{
    gainers: Array<{ listingId: string; priceChange: number; percentage: number }>;
    decliners: Array<{ listingId: string; priceChange: number; percentage: number }>;
  }> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    try {
      // Get price changes (comparing current price to average sale price in last 24h)
      const result = await pool.query<{
        listing_id: string;
        current_price: number;
        avg_sale_price_24h: string;
        price_change: string;
      }>(
        `SELECT 
          al.id as listing_id,
          al.price_credits as current_price,
          COALESCE(AVG(ap.credits_spent) FILTER (WHERE ap.created_at >= NOW() - INTERVAL '24 hours'), al.price_credits)::numeric as avg_sale_price_24h,
          (al.price_credits - COALESCE(AVG(ap.credits_spent) FILTER (WHERE ap.created_at >= NOW() - INTERVAL '24 hours'), al.price_credits))::numeric as price_change
         FROM avatar_listings al
         LEFT JOIN avatar_purchases ap ON ap.listing_id = al.id
         WHERE al.status = 'active'
           AND EXISTS (
             SELECT 1 FROM avatar_purchases ap2
             WHERE ap2.listing_id = al.id
               AND ap2.created_at >= NOW() - INTERVAL '24 hours'
           )
         GROUP BY al.id, al.price_credits
         ORDER BY price_change DESC
         LIMIT $1`,
        [limit * 2]
      );

      const movers = result.rows.map(row => {
        const priceChange = parseFloat(row.price_change);
        const avgPrice = parseFloat(row.avg_sale_price_24h);
        const percentage = avgPrice > 0 ? (priceChange / avgPrice) * 100 : 0;

        return {
          listingId: row.listing_id,
          priceChange,
          percentage,
        };
      });

      const gainers = movers
        .filter(m => m.priceChange > 0)
        .slice(0, limit)
        .sort((a, b) => b.percentage - a.percentage);

      const decliners = movers
        .filter(m => m.priceChange < 0)
        .slice(0, limit)
        .sort((a, b) => a.percentage - b.percentage);

      return { gainers, decliners };
    } catch (error: any) {
      logger.error('Failed to get top movers', { error: error?.message });
      return { gainers: [], decliners: [] };
    }
  }

  /**
   * Get comprehensive market insights
   */
  static async getMarketInsights(): Promise<MarketInsights> {
    try {
      const [stats, trending, topMovers, priceHistory] = await Promise.all([
        this.getMarketStats(),
        this.getTrendingAvatars(10),
        this.getTopMovers(5),
        this.getPriceHistory(30),
      ]);

      // Get collection stats by attribution type
      const pool = neonDatabase.getPool();
      if (!pool) {
        throw new InternalServerError('Database pool not available');
      }

      const collectionStats = await pool.query<{
        attribution_type: string | null;
        count: string;
        avg_price: string;
        volume: string;
      }>(
        `SELECT 
          afr.attribution_type,
          COUNT(DISTINCT al.id) as count,
          COALESCE(AVG(al.price_credits), 0)::numeric as avg_price,
          COALESCE(SUM(ap.credits_spent), 0)::bigint as volume
         FROM avatar_listings al
         INNER JOIN avatar_forge_requests afr ON al.avatar_id = afr.id
         LEFT JOIN avatar_purchases ap ON ap.listing_id = al.id
         WHERE al.status = 'active'
         GROUP BY afr.attribution_type`
      );

      const byAttributionType: Record<string, { count: number; avgPrice: number; volume: number }> = {};
      collectionStats.rows.forEach(row => {
        const type = row.attribution_type || 'unknown';
        byAttributionType[type] = {
          count: parseInt(row.count, 10),
          avgPrice: Math.round(parseFloat(row.avg_price)),
          volume: parseInt(row.volume, 10),
        };
      });

      return {
        stats,
        trending,
        topMovers,
        priceHistory,
        collectionStats: {
          byAttributionType,
          byStyle: {}, // TODO: Add style-based stats if we track styles
        },
      };
    } catch (error: any) {
      logger.error('Failed to get market insights', { error: error?.message });
      throw new InternalServerError('Failed to fetch market insights');
    }
  }

  /**
   * Get floor price for a specific filter set
   */
  static async getFloorPrice(filters?: {
    sellerId?: string;
    minPrice?: number;
    maxPrice?: number;
    attributionType?: string;
  }): Promise<number> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    try {
      const conditions: string[] = ["al.status = 'active'"];
      const params: any[] = [];
      let paramIndex = 1;

      if (filters?.sellerId) {
        conditions.push(`al.seller_id = $${paramIndex++}`);
        params.push(filters.sellerId);
      }

      if (filters?.minPrice !== undefined) {
        conditions.push(`al.price_credits >= $${paramIndex++}`);
        params.push(filters.minPrice);
      }

      if (filters?.maxPrice !== undefined) {
        conditions.push(`al.price_credits <= $${paramIndex++}`);
        params.push(filters.maxPrice);
      }

      if (filters?.attributionType) {
        conditions.push(`afr.attribution_type = $${paramIndex++}`);
        params.push(filters.attributionType);
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

      const result = await pool.query<{ floor_price: string }>(
        `SELECT COALESCE(MIN(al.price_credits), 0)::bigint as floor_price
         FROM avatar_listings al
         ${filters?.attributionType ? 'INNER JOIN avatar_forge_requests afr ON al.avatar_id = afr.id' : ''}
         ${whereClause}`,
        params
      );

      return parseInt(result.rows[0].floor_price, 10);
    } catch (error: any) {
      logger.error('Failed to get floor price', { error: error?.message });
      return 0;
    }
  }
}

