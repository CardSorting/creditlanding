import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { NotFoundError } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { CreatorService } from '../../../../../../../../../../server/src/domains/creators/services/creatorService';

/**
 * GET /api/v1/creators/:username
 * Get creator profile with designs and stats
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) => {
  const { username } = await params;
  const creator = CreatorService.getByUsername(username);

  if (!creator) {
    throw new NotFoundError(`Creator with username "${username}" not found`);
  }

  const designs = CreatorService.getCreatorDesigns(username);
  const stats = CreatorService.calculateCreatorStats(username);

  return ApiResponseHelper.success({
    data: creator,
    designs,
    stats,
  }, 'Creator profile retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

