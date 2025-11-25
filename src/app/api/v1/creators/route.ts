import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { parseQueryParams } from '@/lib/server/api/validator';
import { CreatorService } from '@server/domains/creators/services/creatorService';

/**
 * GET /api/v1/creators
 * Get all creators with pagination and filtering
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const queryParams = parseQueryParams(request);
  const result = CreatorService.getAll(queryParams as any);
  return ApiResponseHelper.success(result, 'Creators retrieved successfully');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

