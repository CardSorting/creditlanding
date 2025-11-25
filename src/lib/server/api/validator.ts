import { z, ZodSchema } from 'zod';
import { NextRequest } from 'next/server';
import { BadRequestError } from './error-handler';

/**
 * Validate request data using Zod schemas
 * Throws BadRequestError if validation fails
 */
export function validateRequest<T = unknown>(data: unknown, schema: ZodSchema<T>): T {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const details: Record<string, string[]> = {};
      error.errors.forEach((err) => {
        const path = err.path.join('.');
        if (!details[path]) {
          details[path] = [];
        }
        details[path].push(err.message);
      });
      throw new BadRequestError('Validation failed', details);
    }
    throw error;
  }
}

/**
 * Safe parse - returns success/error instead of throwing
 */
export function safeParseRequest<T = unknown>(
  data: unknown,
  schema: ZodSchema<T>
): { success: true; data: T } | { success: false; error: z.ZodError } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return { success: false, error: result.error };
}

/**
 * Parse query parameters from Next.js request
 */
export function parseQueryParams(request: NextRequest): Record<string, string | string[] | undefined> {
  const { searchParams } = request.nextUrl;
  const params: Record<string, string | string[] | undefined> = {};
  
  for (const [key, value] of searchParams.entries()) {
    if (params[key]) {
      // Convert to array if multiple values
      const existing = params[key];
      params[key] = Array.isArray(existing) 
        ? [...existing, value]
        : [existing as string, value];
    } else {
      params[key] = value;
    }
  }
  
  return params;
}

