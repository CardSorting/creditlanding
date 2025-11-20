/**
 * Order Number Generator
 * Generates human-readable order numbers (e.g., #ORD-2025-001234)
 * Inspired by Shopify's order numbering system
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import logger from '../../../shared/utils/logger';

/**
 * Generate a human-readable order number
 * Format: ORD-YYYY-NNNNNN (e.g., ORD-2025-001234)
 */
export async function generateOrderNumber(): Promise<string> {
  const pool = neonDatabase.getPool();
  if (!pool) {
    throw new Error('Database connection not available');
  }

  try {
    const year = new Date().getFullYear();
    
    // Get the last order number for this year
    const result = await pool.query<{ order_number: string }>(
      `SELECT order_number FROM print_orders 
       WHERE order_number LIKE $1 
       ORDER BY order_number DESC 
       LIMIT 1`,
      [`ORD-${year}-%`]
    );

    let sequence = 1;
    
    if (result.rows.length > 0) {
      const lastOrderNumber = result.rows[0].order_number;
      const match = lastOrderNumber.match(/ORD-\d{4}-(\d+)/);
      if (match) {
        sequence = parseInt(match[1], 10) + 1;
      }
    }

    // Format: ORD-YYYY-NNNNNN (6 digits, zero-padded)
    const orderNumber = `ORD-${year}-${sequence.toString().padStart(6, '0')}`;
    
    logger.debug('Generated order number', { orderNumber, year, sequence });
    return orderNumber;
  } catch (error: any) {
    logger.error('Failed to generate order number', {
      error: error?.message,
      stack: error?.stack,
    });
    // Fallback: use timestamp-based number
    const year = new Date().getFullYear();
    const timestamp = Date.now().toString().slice(-6);
    return `ORD-${year}-${timestamp}`;
  }
}

