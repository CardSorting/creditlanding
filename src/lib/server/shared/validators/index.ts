import { z } from 'zod';

// Common parameter schemas
export const idParamSchema = z.object({
  id: z.string().min(1),
});

export const usernameParamSchema = z.object({
  username: z.string().min(1),
});

export const listingIdParamSchema = z.object({
  listingId: z.string().min(1),
});

// Pagination schema
export const paginationSchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
});

