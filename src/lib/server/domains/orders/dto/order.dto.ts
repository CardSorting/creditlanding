/**
 * Order DTOs
 */

import { z } from 'zod';
import { RequestDTO } from '../../../shared/dto';

/**
 * Create Print Order Request DTO
 */
export class CreatePrintOrderDTO extends RequestDTO {
  schema = z.object({
    designSetId: z.string().uuid('Design set ID must be a valid UUID'),
    shippingName: z.string().min(1, 'Shipping name is required').max(255),
    shippingEmail: z.string().email('Valid email is required').max(255),
    shippingAddressLine1: z.string().min(1, 'Address line 1 is required').max(255),
    shippingAddressLine2: z.string().max(255).optional(),
    shippingCity: z.string().min(1, 'City is required').max(100),
    shippingState: z.string().min(1, 'State is required').max(100),
    shippingPostalCode: z.string().min(1, 'Postal code is required').max(20),
    shippingCountry: z.string().max(100).default('US'),
    shippingPhone: z.string().max(20).optional(),
    quantity: z.number().int().min(1).max(10).default(1),
    variantType: z.enum(['alpha', 'beta', 'both'], {
      errorMap: () => ({ message: 'Variant type must be "alpha", "beta", or "both"' }),
    }),
    notes: z.string().max(1000).optional(),
  });
}

/**
 * Update Order Status DTO
 */
export class UpdateOrderStatusDTO extends RequestDTO {
  schema = z.object({
    status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled'], {
      errorMap: () => ({ message: 'Invalid order status' }),
    }),
    adminNotes: z.string().max(2000).optional(),
    trackingNumber: z.string().max(100).optional(),
  });
}

/**
 * Order Query DTO
 */
export class OrderQueryDTO extends RequestDTO {
  schema = z.object({
    userId: z.string().optional(),
    status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']).optional(),
    limit: z.coerce.number().int().min(1).max(100).default(50),
    offset: z.coerce.number().int().min(0).default(0),
    sortBy: z.enum(['created_at', 'updated_at', 'status']).default('created_at'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
    includeArchived: z.coerce.boolean().optional(),
  });
}

