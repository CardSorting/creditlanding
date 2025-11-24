import { z } from 'zod';
import { paginationSchema } from '../../../shared/validators';

// Creator query schema
export const creatorQuerySchema = paginationSchema.extend({
  verified: z.enum(['true', 'false']).optional(),
  sort: z.enum(['earnings', 'designs', 'sales', 'recent']).optional(),
  search: z.string().min(1).optional(),
});

// Re-export listing management validators
export {
  updateListingSchema,
  bulkUpdateStatusSchema,
  getCreatorListingsQuerySchema,
} from './listingManagement';

