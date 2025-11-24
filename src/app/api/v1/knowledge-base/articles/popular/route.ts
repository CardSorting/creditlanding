import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { KnowledgeBaseService } from '../../../../../../../../../../server/src/domains/knowledge-base/services/knowledgeBaseService';

/**
 * GET /api/v1/knowledge-base/articles/popular
 * Get popular articles
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const queryParams = parseQueryParams(request);
  const limit = queryParams.limit ? parseInt(queryParams.limit as string, 10) : 4;

  const articles = KnowledgeBaseService.getPopularArticles(limit);

  return ApiResponseHelper.success(
    { data: articles, count: articles.length },
    'Popular articles retrieved successfully'
  );
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

