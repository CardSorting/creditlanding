import { z } from 'zod';

// Pagination schemas
export const paginationSchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
});

// Creator query schema
export const creatorQuerySchema = paginationSchema.extend({
  verified: z.enum(['true', 'false']).optional(),
  sort: z.enum(['earnings', 'designs', 'sales', 'recent']).optional(),
  search: z.string().min(1).optional(),
});

// Design query schema
export const designQuerySchema = paginationSchema.extend({
  category: z.string().optional(),
  featured: z.enum(['true', 'false']).optional(),
  trending: z.enum(['true', 'false']).optional(),
  creator: z.string().optional(),
  sort: z.enum(['popular', 'sales', 'price', 'recent']).optional(),
  search: z.string().min(1).optional(),
});

// Testimonial query schema
export const testimonialQuerySchema = z.object({
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
  verified: z.enum(['true', 'false']).optional(),
});

// Contact form schema
export const contactFormSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email address'),
  subject: z.string().max(200).optional(),
  message: z.string().min(10, 'Message must be at least 10 characters').max(5000),
});

// Params schemas
export const usernameParamSchema = z.object({
  username: z.string().min(1),
});

export const idParamSchema = z.object({
  id: z.string().min(1),
});

// Gemini image generation schema with enhanced validation
export const geminiImageGenerationSchema = z.object({
  baseImageBase64: z
    .string()
    .min(1, 'Base image is required')
    .refine(
      (val) => val.startsWith('data:image/'),
      'Base image must be a valid data URL starting with "data:image/"'
    )
    .refine(
      (val) => {
        // Basic validation that it's not empty after prefix
        const base64Data = val.replace(/^data:image\/\w+;base64,/, '');
        return base64Data.length > 0;
      },
      'Base image data is empty'
    ),
  overlayImageBase64: z
    .string()
    .refine(
      (val) => !val || val.startsWith('data:image/'),
      'Overlay image must be a valid data URL starting with "data:image/" if provided'
    )
    .refine(
      (val) => {
        if (!val) return true;
        const base64Data = val.replace(/^data:image\/\w+;base64,/, '');
        return base64Data.length > 0;
      },
      'Overlay image data is empty'
    )
    .optional()
    .nullable(),
  prompt: z
    .string()
    .min(10, 'Prompt must be at least 10 characters long')
    .max(5000, 'Prompt must be less than 5000 characters')
    .refine(
      (val) => val.trim().length >= 10,
      'Prompt cannot be only whitespace'
    ),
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

// Marketplace schemas
export const marketplaceListingCreateSchema = z.object({
  designSetId: z.string().uuid('Design set ID must be a valid UUID'),
  title: z.string().min(3, 'Title is required').max(255),
  description: z.string().max(1000).optional(),
  priceCredits: z.number().int().min(10, 'Minimum price is 10 credits').max(100000, 'Maximum price is 100000 credits'),
  sellerHandle: z.string().max(255).optional(),
  stockLimit: z.number().int().min(1, 'Stock limit must be at least 1').optional().nullable(),
});

export const marketplacePurchaseSchema = z.object({
  listingId: z.string().uuid('Listing ID must be a valid UUID'),
  idempotencyKey: z.string().min(8).max(64).optional(),
});

// Knowledge Base schemas
export const knowledgeBaseQuerySchema = z.object({
  category: z.string().min(1).max(100).optional(),
  featured: z.enum(['true', 'false']).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).refine((n) => n > 0 && n <= 100, 'Limit must be between 1 and 100').optional(),
});

export const knowledgeBaseSearchSchema = z.object({
  q: z.string().min(1, 'Search query is required').max(200, 'Search query too long'),
  limit: z.string().regex(/^\d+$/).transform(Number).refine((n) => n > 0 && n <= 50, 'Limit must be between 1 and 50').optional(),
});

export const knowledgeBaseIdParamSchema = z.object({
  id: z.string().min(1).max(200),
});
