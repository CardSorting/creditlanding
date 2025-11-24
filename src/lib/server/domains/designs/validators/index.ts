import { z } from 'zod';
import { paginationSchema } from '../../../shared/validators';

// Design query schema
export const designQuerySchema = paginationSchema.extend({
  category: z.string().optional(),
  featured: z.enum(['true', 'false']).optional(),
  trending: z.enum(['true', 'false']).optional(),
  creator: z.string().optional(),
  sort: z.enum(['popular', 'sales', 'price', 'recent']).optional(),
  search: z.string().min(1).optional(),
});

// User design creation schema
export const userDesignCreateSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  imageDataUrl: z
    .string()
    .min(1, 'Image data URL is required')
    .refine(
      (val) => val.startsWith('data:image/'),
      'Image must be a valid data URL starting with "data:image/"'
    ),
  variantType: z.enum(['alpha', 'beta'], {
    errorMap: () => ({ message: 'Variant type must be "alpha" or "beta"' }),
  }),
  designSetId: z.string().uuid('Design set ID must be a valid UUID'),
  baseTemplateUrl: z.string().url().optional().nullable(),
  overlayImageUrl: z.string().url().optional().nullable(),
  prompt: z.string().max(5000).optional().nullable(),
});

// User design query schema
export const userDesignQuerySchema = z.object({
  variantType: z.enum(['alpha', 'beta']).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  offset: z.string().regex(/^\d+$/).transform(Number).optional(),
});

