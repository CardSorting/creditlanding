import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { NotFoundError } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { KnowledgeBaseService } from '../../../../../../../../../../../../server/src/domains/knowledge-base/services/knowledgeBaseService';

/**
 * GET /api/v1/knowledge-base/categories/:id
 * Get category by ID
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const { id } = await params;
  const category = KnowledgeBaseService.getCategoryById(id);

  if (!category) {
    throw new NotFoundError('Category not found');
  }

  const articles = KnowledgeBaseService.getAllArticles(id);

  return ApiResponseHelper.success(
    { data: { ...category, articles } },
    'Category retrieved successfully'
  );
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

