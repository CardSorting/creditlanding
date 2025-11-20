import { z } from 'zod';

/**
 * Validators for marketplace endpoints
 */

// Marketplace listing creation schema
export const marketplaceListingCreateSchema = z.object({
  designSetId: z.string().uuid('Design set ID must be a valid UUID'),
  title: z.string().min(3, 'Title is required').max(255),
  description: z.string().max(5000).optional(),
  priceCredits: z.number().int().min(10, 'Minimum price is 10 credits').max(100000, 'Maximum price is 100000 credits'),
  sellerHandle: z.string().max(255).optional(),
  stockLimit: z.number().int().min(1, 'Stock limit must be at least 1').optional().nullable(),
  tags: z.array(z.string().min(2).max(50)).max(10, 'Maximum 10 tags allowed').optional(),
});

// Marketplace purchase schema (listingId comes from URL params)
export const marketplacePurchaseBodySchema = z.object({
  idempotencyKey: z.string().min(8).max(64).optional(),
});

