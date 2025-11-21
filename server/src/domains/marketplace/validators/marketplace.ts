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
  // Drop fields
  isDrop: z.boolean().optional(),
  dropStartTime: z.string().datetime().or(z.date()).optional(),
  dropEndTime: z.string().datetime().or(z.date()).nullable().optional(),
  dropTeaser: z.string().max(1000, 'Drop teaser cannot exceed 1000 characters').optional(),
}).refine((data) => {
  // If isDrop is true, dropStartTime and stockLimit are required
  if (data.isDrop) {
    return !!data.dropStartTime && !!data.stockLimit;
  }
  return true;
}, {
  message: 'Drops require dropStartTime and stockLimit',
  path: ['isDrop'],
});

// Marketplace purchase schema (listingId comes from URL params)
export const marketplacePurchaseBodySchema = z.object({
  idempotencyKey: z.string().min(8).max(64).optional(),
});

