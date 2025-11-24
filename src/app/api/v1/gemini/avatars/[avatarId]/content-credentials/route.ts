import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { ContentCredentialsService } from '../../../../../../../../../../server/src/domains/gemini/services/contentCredentialsService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/gemini/avatars/:avatarId/content-credentials
 * Get C2PA Content Credentials
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ avatarId: string }> }
) => {
  const { avatarId } = await params;
  
  const result = await ContentCredentialsService.verifyContentCredentials(avatarId);
  
  if (!result.valid) {
    throw new BadRequestError(result.errors?.join(', ') || 'Invalid content credentials');
  }
  
  return ApiResponseHelper.success(result.credential, 'Content credentials retrieved');
});

export const config = apiRouteConfig.dynamic;

