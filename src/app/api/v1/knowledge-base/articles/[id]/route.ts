import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { NotFoundError } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { KnowledgeBaseService } from '../../../../../../../../../../server/src/domains/knowledge-base/services/knowledgeBaseService';

/**
 * GET /api/v1/knowledge-base/articles/:id
 * Get article by ID or slug
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id } = await params;
  const article = KnowledgeBaseService.getArticleById(id);

  if (!article) {
    throw new NotFoundError('Article not found');
  }

  return ApiResponseHelper.success({ data: article }, 'Article retrieved successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

