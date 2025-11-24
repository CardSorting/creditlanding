import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { parseQueryParams, validateRequest } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { UserDesignService } from '../../../../../../../../../../server/src/domains/designs/services/userDesignService';
import { z } from 'zod';

const userDesignCreateSchema = z.object({
  name: z.string().min(1).max(255),
  imageDataUrl: z.string().min(1),
  variantType: z.enum(['alpha', 'beta']),
  designSetId: z.string().uuid(),
  baseTemplateUrl: z.string().url().optional(),
  overlayImageUrl: z.string().url().optional(),
  prompt: z.string().max(5000).optional(),
});

/**
 * POST /api/v1/designs/my
 * Create a new user design
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const body = await request.json();
  
  const validatedData = validateRequest(body, userDesignCreateSchema);
  const { name, imageDataUrl, variantType, designSetId, baseTemplateUrl, overlayImageUrl, prompt } = validatedData;

  const design = await UserDesignService.create(user.id, {
    name,
    imageDataUrl,
    variantType,
    designSetId,
    baseTemplateUrl,
    overlayImageUrl,
    prompt,
  });

  return ApiResponseHelper.created(design, 'Design created successfully');
});

/**
 * GET /api/v1/designs/my
 * Get current user's designs
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const queryParams = parseQueryParams(request);
  
  const variantType = queryParams.variantType as 'alpha' | 'beta' | undefined;
  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : undefined;
  const offset = queryParams.offset ? parseInt(queryParams.offset as string, 10) : undefined;

  if (variantType && !['alpha', 'beta'].includes(variantType)) {
    throw new Error('Invalid variant type');
  }

  const result = await UserDesignService.getUserDesigns({
    userId: user.id,
    variantType,
    limit,
    offset,
  });

  return ApiResponseHelper.success(result, 'User designs retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

