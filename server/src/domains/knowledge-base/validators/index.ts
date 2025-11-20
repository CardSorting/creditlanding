import { z } from 'zod';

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

