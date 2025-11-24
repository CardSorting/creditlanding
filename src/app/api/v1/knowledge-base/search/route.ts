import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { BadRequestError } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { KnowledgeBaseService } from '../../../../../../../../../../server/src/domains/knowledge-base/services/knowledgeBaseService';

/**
 * GET /api/v1/knowledge-base/search
 * Search articles
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const queryParams = parseQueryParams(request);
  const query = queryParams.q as string;
  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : 20;

  if (!query || !query.trim()) {
    throw new BadRequestError('Search query is required');
  }

  const results = KnowledgeBaseService.searchArticles(query, limit);

  return ApiResponseHelper.success(
    { data: results, count: results.length },
    'Search completed successfully'
  );
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

