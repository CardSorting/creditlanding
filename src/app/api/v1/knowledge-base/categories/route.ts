import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { KnowledgeBaseService } from '../../../../../../../../../../server/src/domains/knowledge-base/services/knowledgeBaseService';

/**
 * GET /api/v1/knowledge-base/categories
 * Get all categories
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const categories = KnowledgeBaseService.getCategories();

  return ApiResponseHelper.success(
    { data: categories, count: categories.length },
    'Categories retrieved successfully'
  );
});

