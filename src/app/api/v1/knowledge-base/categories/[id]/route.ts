import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { NotFoundError } from '@/lib/server/api/error-handler';
import { KnowledgeBaseService } from '@server/domains/knowledge-base/services/knowledgeBaseService';

/**
 * GET /api/v1/knowledge-base/categories/:id
 * Get category by ID
 */
export const GET = withErrorHandler(async (
  _request: NextRequest,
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
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

