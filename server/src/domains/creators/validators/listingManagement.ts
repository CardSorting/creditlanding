import { z } from 'zod';

/**
 * Validators for creator listing management endpoints
 */

// Update listing schema
export const updateListingSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(255, 'Title cannot exceed 255 characters').optional(),
  description: z.string().max(5000, 'Description cannot exceed 5000 characters').optional().nullable(),
  priceCredits: z.number().int().min(10, 'Minimum price is 10 credits').max(100000, 'Maximum price is 100000 credits').optional(),
  status: z.enum(['active', 'paused', 'sold_out']).optional(),
  stockLimit: z.number().int().min(1, 'Stock limit must be at least 1').optional().nullable(),
  tags: z.array(z.string().min(2).max(50)).max(10, 'Maximum 10 tags allowed').optional(),
});

// Bulk update status schema
export const bulkUpdateStatusSchema = z.object({
  listingIds: z.array(z.string().uuid('Each listing ID must be a valid UUID')).min(1, 'At least one listing ID is required').max(50, 'Cannot update more than 50 listings at once'),
  status: z.enum(['active', 'paused'], {
    errorMap: () => ({ message: 'Status must be either "active" or "paused"' }),
  }),
});

// Get creator listings query schema
export const getCreatorListingsQuerySchema = z.object({
  status: z.enum(['active', 'paused', 'sold_out', 'inactive']).optional(),
  includeDeleted: z.enum(['true', 'false']).optional().transform(val => val === 'true'),
  page: z.string().optional().transform(val => (val ? parseInt(val, 10) : 1)).pipe(z.number().int().min(1)),
  limit: z.string().optional().transform(val => (val ? parseInt(val, 10) : 20)).pipe(z.number().int().min(1).max(100)),
  sortBy: z.enum(['created_at', 'updated_at', 'total_sales', 'price_credits']).optional().default('updated_at'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

