import { PoolClient } from 'pg';
import { BadRequestError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

/**
 * Atomic service for reselling validation
 * Single Responsibility: Validate if a purchased item can be resold
 */
export class ResellValidationService {
  /**
   * Check if a design set can be resold based on original seller stock status
   */
  static async validateResellEligibility(
    client: PoolClient,
    designSetId: string,
    sellerId: string
  ): Promise<void> {
    // Check if this design set was purchased
    const purchasedCheck = await client.query<{ 
      purchase_id: string;
      listing_id: string;
      seller_id: string;
      stock_available: number | null;
      status: string;
      stock_limit: number | null;
      listing_exists: boolean;
    }>(
      `
        SELECT 
          dsp.id as purchase_id,
          dsp.listing_id,
          dsp.seller_id,
          COALESCE(ml.stock_available, -1) as stock_available,
          COALESCE(ml.status, 'deleted') as status,
          ml.stock_limit,
          CASE WHEN ml.id IS NOT NULL THEN true ELSE false END as listing_exists
        FROM design_set_purchases dsp
        LEFT JOIN marketplace_listings ml ON ml.id = dsp.listing_id
        WHERE dsp.design_set_id = $1 AND dsp.buyer_id = $2
        ORDER BY dsp.created_at DESC
        FOR UPDATE
      `,
      [designSetId, sellerId]
    );

    if (purchasedCheck.rows.length === 0) {
      // Not a purchased item, reselling is allowed
      return;
    }

    // Check each purchase - user can only resell if ALL original listings are out of stock
    const blockingListings: Array<{ listingId: string; sellerId: string; reason: string }> = [];
    
    for (const purchase of purchasedCheck.rows) {
      if (!purchase.listing_exists) {
        // If listing was deleted, allow reselling
        continue;
      }

      const hasUnlimitedStock = purchase.stock_limit === null || purchase.stock_limit === undefined;
      const isOutOfStock = purchase.stock_available !== null && 
                          purchase.stock_available !== undefined && 
                          purchase.stock_available <= 0;
      
      if (hasUnlimitedStock) {
        blockingListings.push({
          listingId: purchase.listing_id,
          sellerId: purchase.seller_id,
          reason: 'unlimited_stock'
        });
      } else if (!isOutOfStock) {
        blockingListings.push({
          listingId: purchase.listing_id,
          sellerId: purchase.seller_id,
          reason: 'in_stock'
        });
      }
    }

    if (blockingListings.length > 0) {
      const unlimitedStockBlockers = blockingListings.filter(b => b.reason === 'unlimited_stock');
      const inStockBlockers = blockingListings.filter(b => b.reason === 'in_stock');
      
      if (unlimitedStockBlockers.length > 0) {
        throw new BadRequestError(
          'You cannot resell items purchased from listings with unlimited stock. ' +
          'The original seller(s) still have stock available.'
        );
      }
      
      if (inStockBlockers.length > 0) {
        // Re-verify stock atomically right before throwing error
        const stockRecheck = await client.query<{ listing_id: string; stock_available: number | null }>(
          `
            SELECT listing_id, stock_available
            FROM marketplace_listings
            WHERE id = ANY($1::uuid[])
            FOR UPDATE
          `,
          [inStockBlockers.map(b => b.listingId)]
        );
        
        const stillInStock = stockRecheck.rows.filter(r => 
          r.stock_available !== null && r.stock_available > 0
        );
        
        if (stillInStock.length > 0) {
          const stockInfo = stillInStock.map(r => 
            `${r.stock_available} item(s)`
          ).join(', ');
          throw new BadRequestError(
            `You cannot resell this item yet. The original seller(s) still have ${stockInfo} in stock. ` +
            'You can only resell when all original listings are completely out of stock.'
          );
        }
      }
    }

    // Additional check: Verify no active listings exist from original sellers
    const originalSellerIds = [...new Set(purchasedCheck.rows
      .filter(p => p.listing_exists)
      .map(p => p.seller_id))];
    
    if (originalSellerIds.length > 0) {
      const activeOriginalListings = await client.query<{ id: string; seller_id: string; stock_available: number | null; stock_limit: number | null }>(
        `
          SELECT id, seller_id, stock_available, stock_limit
          FROM marketplace_listings
          WHERE design_set_id = $1 
            AND seller_id = ANY($2::varchar[])
            AND status = 'active'
            AND (stock_limit IS NULL OR stock_available > 0)
        FOR UPDATE
        `,
        [designSetId, originalSellerIds]
      );

      if (activeOriginalListings.rows.length > 0) {
        const blockers = activeOriginalListings.rows.map(r => {
          if (r.stock_limit === null) {
            return 'unlimited stock';
          }
          return `${r.stock_available} item(s) in stock`;
        }).join(', ');
        
        throw new BadRequestError(
          `You cannot resell this item. The original seller(s) have active listings with ${blockers} for this design set.`
        );
      }
    }

    // Final atomic validation: Re-check purchase eligibility right before insertion
    const existingListingIds = purchasedCheck.rows
      .filter(p => p.listing_exists)
      .map(p => p.listing_id);
    
    if (existingListingIds.length > 0) {
      const finalStockCheck = await client.query<{
        listing_id: string;
        stock_available: number | null;
        stock_limit: number | null;
      }>(
        `
          SELECT 
            id as listing_id,
            stock_available,
            stock_limit
          FROM marketplace_listings
          WHERE id = ANY($1::uuid[])
            AND stock_limit IS NOT NULL
            AND stock_available > 0
          FOR UPDATE
        `,
        [existingListingIds]
      );

      if (finalStockCheck.rows.length > 0) {
        const blocking = finalStockCheck.rows[0];
        throw new BadRequestError(
          `Stock status changed during transaction. The original seller now has ${blocking.stock_available} item(s) in stock. ` +
          'Please try again when the original listing is out of stock.'
        );
      }
    }
  }
}

