import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { NotFoundError } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { DesignService } from '../../../../../../../../../../server/src/domains/designs/services/designService';

/**
 * GET /api/v1/designs/:id
 * Get design by ID with related designs
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id } = await params;
  const design = DesignService.getById(id);

  if (!design) {
    throw new NotFoundError(`Design with ID "${id}" not found`);
  }

  const related = DesignService.getRelated(design);
  return ApiResponseHelper.success({
    data: design,
    related,
  }, 'Design retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

