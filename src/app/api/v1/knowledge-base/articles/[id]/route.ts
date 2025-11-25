import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { NotFoundError } from '@/lib/server/api/error-handler';
import { KnowledgeBaseService } from '@server/domains/knowledge-base/services/knowledgeBaseService';

/**
 * GET /api/v1/knowledge-base/articles/:id
 * Get article by ID or slug
 */
export const GET = withErrorHandler(async (
  _request: NextRequest,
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
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

