/**
 * Checkout Session DTOs
 */

import { z } from 'zod';
import { RequestDTO } from '../../../shared/dto';

/**
 * Create Checkout Session Request DTO
 */
export class CreateCheckoutSessionDTO extends RequestDTO {
  schema = z.object({
    designSetId: z.string().uuid('Design set ID must be a valid UUID'),
    variantType: z.enum(['alpha', 'beta', 'both'], {
      errorMap: () => ({ message: 'Variant type must be "alpha", "beta", or "both"' }),
    }),
    quantity: z.number().int().min(1).max(10).default(1),
  });
}

/**
 * Update Checkout Session Request DTO
 */
export class UpdateCheckoutSessionDTO extends RequestDTO {
  schema = z.object({
    step: z.enum(['information', 'review', 'confirmation']).optional(),
    variantType: z.enum(['alpha', 'beta', 'both']).optional(),
    quantity: z.number().int().min(1).max(10).optional(),
    shippingName: z.string().min(1).max(255).optional(),
    shippingEmail: z.string().email('Valid email is required').max(255).optional(),
    shippingAddressLine1: z.string().min(1).max(255).optional(),
    shippingAddressLine2: z.string().max(255).optional(),
    shippingCity: z.string().min(1).max(100).optional(),
    shippingState: z.string().min(1).max(100).optional(),
    shippingPostalCode: z.string().min(1).max(20).optional(),
    shippingCountry: z.string().max(100).optional(),
    shippingPhone: z.string().max(20).optional(),
    notes: z.string().max(1000).optional(),
  });
}

