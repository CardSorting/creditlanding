import { PoolClient } from 'pg';
import { BadRequestError } from '../../../shared/errors';
import { validateStockLimit } from '../utils/validators';
import { ERROR_MESSAGES } from '../constants';

/**
 * Stock Service
 * 
 * Responsibilities:
 * - Validate stock limits
 * - Calculate initial stock
 * - Decrement stock on purchase
 * - Check stock status
 * 
 * Does NOT:
 * - Create listings (delegates to ListingService)
 * - Handle purchases (delegates to PurchaseService)
 */
export class StockService {
  /**
   * Validate stock limit value
   * @deprecated Use validateStockLimit from utils/validators instead
   */
  static validateStockLimit(stockLimit: number | null | undefined): void {
    validateStockLimit(stockLimit);
  }

  /**
   * Calculate initial stock available based on stock limit
   */
  static calculateInitialStock(stockLimit: number | null | undefined): number | null {
    if (stockLimit === null || stockLimit === undefined) {
      return null; // Unlimited stock
    }
    return stockLimit;
  }

  /**
   * Check if listing is out of stock
   */
  static isOutOfStock(stockAvailable: number | null | undefined): boolean {
    if (stockAvailable === null || stockAvailable === undefined) {
      return false; // Unlimited stock, never out of stock
    }
    return stockAvailable <= 0;
  }

  /**
   * Check if listing has unlimited stock
   */
  static hasUnlimitedStock(stockLimit: number | null | undefined): boolean {
    return stockLimit === null || stockLimit === undefined;
  }

  /**
   * Decrement stock and update listing status if needed
   */
  static async decrementStock(
    client: PoolClient,
    listingId: string,
    currentStock: number | null | undefined
  ): Promise<void> {
    if (currentStock === null || currentStock === undefined) {
      // Unlimited stock - just increment sales count
      await client.query(
        `UPDATE marketplace_listings 
         SET total_sales = total_sales + 1, 
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $1`,
        [listingId]
      );
      return;
    }

    // Limited stock - decrement and check if sold out
    const newStock = currentStock - 1;
    await client.query(
      `UPDATE marketplace_listings 
       SET total_sales = total_sales + 1, 
           stock_available = $2,
           updated_at = CURRENT_TIMESTAMP,
           status = CASE 
             WHEN $2 <= 0 THEN 'sold_out'
             ELSE status
           END
       WHERE id = $1`,
      [listingId, newStock]
    );
  }

  /**
   * Get stock status for a listing
   */
  static async getStockStatus(
    client: PoolClient,
    listingId: string
  ): Promise<{ stockAvailable: number | null; stockLimit: number | null; isOutOfStock: boolean }> {
    const result = await client.query<{ stock_available: number | null; stock_limit: number | null }>(
      `SELECT stock_available, stock_limit FROM marketplace_listings WHERE id = $1 FOR UPDATE`,
      [listingId]
    );

    if (result.rows.length === 0) {
      throw new BadRequestError(ERROR_MESSAGES.LISTING_NOT_FOUND);
    }

    const { stock_available, stock_limit } = result.rows[0];
    return {
      stockAvailable: stock_available,
      stockLimit: stock_limit,
      isOutOfStock: this.isOutOfStock(stock_available),
    };
  }
}

