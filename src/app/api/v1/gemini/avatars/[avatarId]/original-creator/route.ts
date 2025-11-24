import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { NotFoundError } from '@/lib/api/error-handler';
import { AttributionService } from '../../../../../../../../../../server/src/domains/gemini/services/attributionService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/gemini/avatars/:avatarId/original-creator
 * Get original creator information (simplified)
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ avatarId: string }> }
) => {
  const { avatarId } = await params;
  
  const result = await AttributionService.getOriginalCreator(avatarId);
  
  if (!result) {
    throw new NotFoundError('Avatar not found');
  }
  
  return ApiResponseHelper.success(result, 'Original creator retrieved');
});

export const config = apiRouteConfig.dynamic;

