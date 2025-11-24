import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { NotFoundError, BadRequestError, ForbiddenError } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { validateRequest } from '@/lib/api/validator';
import { z } from 'zod';
import { AttributionService, AttributionData } from '../../../../../../../../../../server/src/domains/gemini/services/attributionService';
import { prisma } from '../../../../../../../../../../server/src/infrastructure/database/prisma';
import logger from '../../../../../../../../../../server/src/shared/utils/logger';
import { apiRouteConfig } from '@/lib/api/route-config';

const setAttributionSchema = z.object({
  originalCreatorId: z.string().min(1, 'originalCreatorId is required'),
  originalAvatarId: z.string().optional(),
  attributionType: z.enum(['original', 'derivative', 'remix', 'collaboration']),
  contributors: z.array(z.any()).optional(),
  licenseIdentifier: z.string().optional(),
  copyrightNotice: z.string().optional(),
  sourceUrl: z.string().url().optional(),
});

/**
 * GET /api/v1/gemini/avatars/:avatarId/attribution
 * Get comprehensive attribution information
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ avatarId: string }> }
) => {
  const { avatarId } = await params;
  
  const result = await AttributionService.getAttribution(avatarId);
  
  if (!result) {
    throw new NotFoundError('Avatar not found');
  }
  
  return ApiResponseHelper.success(result, 'Attribution retrieved');
});

/**
 * POST /api/v1/gemini/avatars/:avatarId/attribution
 * Set attribution (requires ownership)
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ avatarId: string }> }
) => {
  const user = await requireAuth(request);
  const { avatarId } = await params;
  
  const body = await request.json();
  const validated = validateRequest(body, setAttributionSchema);
  
  const userId = user.userId || user.id;
  if (!userId) {
    throw new BadRequestError('User ID not found in authentication token');
  }
  
  // Verify ownership
  const avatar = await prisma.avatarForgeRequest.findUnique({
    where: { id: avatarId },
    select: { userId: true },
  });
  
  if (!avatar) {
    throw new NotFoundError('Avatar not found');
  }
  
  if (avatar.userId !== userId) {
    throw new ForbiddenError('Unauthorized - you can only set attribution for your own avatars');
  }
  
  await AttributionService.setAttribution(avatarId, validated as AttributionData);
  
  logger.info('Attribution set by user', {
    avatarId,
    userId,
    originalCreatorId: validated.originalCreatorId,
  });
  
  return ApiResponseHelper.success({}, 'Attribution set successfully');
});

export const config = apiRouteConfig.dynamic;

