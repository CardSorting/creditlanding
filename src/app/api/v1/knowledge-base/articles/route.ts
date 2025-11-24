import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { KnowledgeBaseService } from '@server/domains/knowledge-base/services/knowledgeBaseService';

/**
 * GET /api/v1/knowledge-base/articles
 * Get all articles with optional filtering
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const queryParams = parseQueryParams(request);
  const category = queryParams.category as string | undefined;
  const featured = queryParams.featured === 'true' ? true : undefined;

  const articles = KnowledgeBaseService.getAllArticles(category, featured);

  return ApiResponseHelper.success(
    { data: articles, count: articles.length },
    'Articles retrieved successfully'
  );
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

