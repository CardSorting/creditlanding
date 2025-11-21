/**
 * Drop Analytics Service
 * Provides NFT-style analytics: rarity scores, floor prices, collection stats
 * Mirrors OpenSea-style analytics without blockchain
 */

import { PoolClient } from 'pg';
import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { DropSecondaryMarketService } from './dropSecondaryMarketService';

export interface RarityScore {
  tokenId: string;
  tokenNumber: number;
  rarityScore: number;
  traitRarity: Record<string, number>;
  overallRank: number;
}

export interface CollectionAnalytics {
  totalTokens: number;
  totalOwners: number;
  floorPrice: number | null;
  averagePrice: number | null;
  totalVolume: number;
  salesCount: number;
  rarityDistribution: Record<string, number>;
  traitDistribution: Record<string, Record<string, number>>;
}

/**
 * Service for drop analytics and rarity calculations
 */
export class DropAnalyticsService {
  /**
   * Calculate rarity score for a token based on traits
   * Uses trait frequency analysis (like Rarity.tools)
   */
  static async calculateRarityScore(tokenId: string): Promise<RarityScore | null> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    try {
      // Get token and its listing
      const tokenResult = await pool.query<{
        id: string;
        token_number: number;
        listing_id: string;
        drop_traits: any;
        drop_rarity: string | null;
      }>(
        `
          SELECT 
            do.id,
            do.token_number,
            do.listing_id,
            ml.drop_traits,
            ml.drop_rarity
          FROM drop_ownership do
          INNER JOIN marketplace_listings ml ON do.listing_id = ml.id
          WHERE do.id = $1
        `,
        [tokenId]
      );

      if (tokenResult.rows.length === 0) {
        return null;
      }

      const token = tokenResult.rows[0];
      const listingId = token.listing_id;

      // Get all tokens in this collection
      const allTokensResult = await pool.query<{
        id: string;
        token_number: number;
        drop_traits: any;
      }>(
        `
          SELECT 
            do.id,
            do.token_number,
            ml.drop_traits
          FROM drop_ownership do
          INNER JOIN marketplace_listings ml ON do.listing_id = ml.id
          WHERE ml.id = $1
        `,
        [listingId]
      );

      const allTokens = allTokensResult.rows;
      const totalTokens = allTokens.length;

      if (totalTokens === 0) {
        return null;
      }

      // Parse traits
      const parseTraits = (traitsJson: any): Array<{ trait_type: string; value: string }> => {
        if (!traitsJson) return [];
        if (typeof traitsJson === 'string') {
          try {
            return JSON.parse(traitsJson);
          } catch {
            return [];
          }
        }
        if (Array.isArray(traitsJson)) {
          return traitsJson;
        }
        return [];
      };

      const tokenTraits = parseTraits(token.drop_traits);

      // Calculate trait frequencies
      const traitFrequencies: Record<string, Record<string, number>> = {};
      
      allTokens.forEach(t => {
        const traits = parseTraits(t.drop_traits);
        traits.forEach(trait => {
          if (!traitFrequencies[trait.trait_type]) {
            traitFrequencies[trait.trait_type] = {};
          }
          traitFrequencies[trait.trait_type][trait.value] = 
            (traitFrequencies[trait.trait_type][trait.value] || 0) + 1;
        });
      });

      // Calculate rarity scores for each trait
      const traitRarity: Record<string, number> = {};
      let totalRarityScore = 0;

      tokenTraits.forEach(trait => {
        const frequency = traitFrequencies[trait.trait_type]?.[trait.value] || 1;
        const rarity = totalTokens / frequency; // Higher = rarer
        traitRarity[`${trait.trait_type}:${trait.value}`] = rarity;
        totalRarityScore += rarity;
      });

      // Calculate overall rank
      const allScores: Array<{ tokenId: string; score: number }> = [];
      
      allTokens.forEach(t => {
        const traits = parseTraits(t.drop_traits);
        let score = 0;
        traits.forEach(trait => {
          const frequency = traitFrequencies[trait.trait_type]?.[trait.value] || 1;
          score += totalTokens / frequency;
        });
        allScores.push({ tokenId: t.id, score });
      });

      allScores.sort((a, b) => b.score - a.score);
      const rank = allScores.findIndex(s => s.tokenId === tokenId) + 1;

      return {
        tokenId,
        tokenNumber: token.token_number,
        rarityScore: totalRarityScore,
        traitRarity,
        overallRank: rank,
      };
    } catch (error: any) {
      logger.error('Failed to calculate rarity score', {
        error: error?.message,
        tokenId,
      });
      return null;
    }
  }

  /**
   * Get collection analytics for a drop
   */
  static async getCollectionAnalytics(listingId: string): Promise<CollectionAnalytics | null> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    try {
      // Get basic stats
      const statsResult = await pool.query<{
        total_tokens: string;
        total_owners: string;
        avg_price: string | null;
        total_volume: string | null;
        sales_count: string;
      }>(
        `
          SELECT 
            COUNT(DISTINCT do.id) as total_tokens,
            COUNT(DISTINCT do.owner_id) as total_owners,
            AVG(dol.price_credits) FILTER (WHERE dol.status = 'sold') as avg_price,
            SUM(dol.price_credits) FILTER (WHERE dol.status = 'sold') as total_volume,
            COUNT(dol.id) FILTER (WHERE dol.status = 'sold') as sales_count
          FROM drop_ownership do
          LEFT JOIN drop_ownership_listings dol ON do.id = dol.ownership_id
          WHERE do.listing_id = $1
        `,
        [listingId]
      );

      const stats = statsResult.rows[0];
      if (!stats) {
        return null;
      }

      // Get floor price
      const floorPrice = await DropSecondaryMarketService.getFloorPrice(listingId);

      // Get rarity distribution
      const rarityResult = await pool.query<{ drop_rarity: string | null; count: string }>(
        `
          SELECT ml.drop_rarity, COUNT(*) as count
          FROM drop_ownership do
          INNER JOIN marketplace_listings ml ON do.listing_id = ml.id
          WHERE do.listing_id = $1
          GROUP BY ml.drop_rarity
        `,
        [listingId]
      );

      const rarityDistribution: Record<string, number> = {};
      rarityResult.rows.forEach(row => {
        const rarity = row.drop_rarity || 'unknown';
        rarityDistribution[rarity] = parseInt(row.count, 10);
      });

      // Get trait distribution
      const traitResult = await pool.query<{ drop_traits: any }>(
        `
          SELECT ml.drop_traits
          FROM drop_ownership do
          INNER JOIN marketplace_listings ml ON do.listing_id = ml.id
          WHERE do.listing_id = $1 AND ml.drop_traits IS NOT NULL
        `,
        [listingId]
      );

      const traitDistribution: Record<string, Record<string, number>> = {};
      
      traitResult.rows.forEach(row => {
        let traits: Array<{ trait_type: string; value: string }> = [];
        if (typeof row.drop_traits === 'string') {
          try {
            traits = JSON.parse(row.drop_traits);
          } catch {
            return;
          }
        } else if (Array.isArray(row.drop_traits)) {
          traits = row.drop_traits;
        }

        traits.forEach(trait => {
          if (!traitDistribution[trait.trait_type]) {
            traitDistribution[trait.trait_type] = {};
          }
          traitDistribution[trait.trait_type][trait.value] = 
            (traitDistribution[trait.trait_type][trait.value] || 0) + 1;
        });
      });

      return {
        totalTokens: parseInt(stats.total_tokens, 10),
        totalOwners: parseInt(stats.total_owners, 10),
        floorPrice,
        averagePrice: stats.avg_price ? parseFloat(stats.avg_price) : null,
        totalVolume: stats.total_volume ? parseInt(stats.total_volume, 10) : 0,
        salesCount: parseInt(stats.sales_count, 10),
        rarityDistribution,
        traitDistribution,
      };
    } catch (error: any) {
      logger.error('Failed to get collection analytics', {
        error: error?.message,
        listingId,
      });
      return null;
    }
  }

  /**
   * Get rarity rankings for a collection
   */
  static async getRarityRankings(
    listingId: string,
    options?: {
      limit?: number;
      offset?: number;
    }
  ): Promise<{
    rankings: RarityScore[];
    total: number;
  }> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database pool not available');
    }

    const limit = options?.limit || 50;
    const offset = options?.offset || 0;

    try {
      // Get all tokens
      const tokensResult = await pool.query<{ id: string }>(
        `
          SELECT do.id
          FROM drop_ownership do
          WHERE do.listing_id = $1
        `,
        [listingId]
      );

      const tokenIds = tokensResult.rows.map(r => r.id);
      const total = tokenIds.length;

      // Calculate rarity for each token
      const rankings: RarityScore[] = [];
      for (const tokenId of tokenIds.slice(offset, offset + limit)) {
        const rarity = await this.calculateRarityScore(tokenId);
        if (rarity) {
          rankings.push(rarity);
        }
      }

      // Sort by rarity score (highest first)
      rankings.sort((a, b) => b.rarityScore - a.rarityScore);

      return { rankings, total };
    } catch (error: any) {
      logger.error('Failed to get rarity rankings', {
        error: error?.message,
        listingId,
      });
      throw new InternalServerError('Failed to retrieve rarity rankings');
    }
  }
}

