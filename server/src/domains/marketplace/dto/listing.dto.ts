/**
 * Marketplace Listing DTOs
 */

import { z } from 'zod';
import { RequestDTO, ResponseDTO } from '../../../shared/dto';

/**
 * Create Listing Request DTO
 */
export class CreateListingDTO extends RequestDTO {
  schema = z.object({
    designSetId: z.string().uuid('Design set ID must be a valid UUID'),
    title: z.string().min(1).max(255),
    description: z.string().max(5000).optional(),
    priceCredits: z.number().int().positive(),
    sellerHandle: z.string().min(1).max(100).optional(),
    stockLimit: z.number().int().positive().nullable().optional(),
  });
}

/**
 * Purchase Listing Request DTO
 */
export class PurchaseListingDTO extends RequestDTO {
  schema = z.object({
    idempotencyKey: z.string().uuid().optional(),
  });
}

/**
 * Listing Query DTO
 */
export class ListingQueryDTO extends RequestDTO {
  schema = z.object({
    status: z.enum(['active', 'sold', 'inactive']).optional(),
    sellerId: z.string().uuid().optional(),
    search: z.string().min(1).optional(),
    page: z.string().regex(/^\d+$/).transform(Number).optional(),
    limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  });
}

