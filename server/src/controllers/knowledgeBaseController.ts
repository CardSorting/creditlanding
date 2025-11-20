import { Request, Response } from 'express';
import { ApiResponseHelper } from '../utils/response';
import { asyncHandler } from '../middleware/errorHandler';
import { KnowledgeBaseService } from '../services/knowledgeBaseService';

export class KnowledgeBaseController {
  /**
   * GET /api/knowledge-base/articles
   * Get all articles with optional filtering
   */
  static getArticles = asyncHandler(async (req: Request, res: Response) => {
    const category = req.query.category as string | undefined;
    const featured = req.query.featured === 'true' ? true : undefined;

    const articles = KnowledgeBaseService.getAllArticles(category, featured);

    return ApiResponseHelper.success(res, { data: articles, count: articles.length }, 'Articles retrieved successfully');
  });

  /**
   * GET /api/knowledge-base/articles/:id
   * Get article by ID or slug
   */
  static getArticle = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const article = KnowledgeBaseService.getArticleById(id);

    if (!article) {
      return ApiResponseHelper.notFound(res, 'Article not found');
    }

    return ApiResponseHelper.success(res, { data: article }, 'Article retrieved successfully');
  });

  /**
   * GET /api/knowledge-base/articles/:id/related
   * Get related articles
   */
  static getRelatedArticles = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const limit = parseInt(req.query.limit as string) || 3;

    const articles = KnowledgeBaseService.getRelatedArticles(id, limit);

    return ApiResponseHelper.success(res, { data: articles, count: articles.length }, 'Related articles retrieved successfully');
  });

  /**
   * GET /api/knowledge-base/categories
   * Get all categories
   */
  static getCategories = asyncHandler(async (_req: Request, res: Response) => {
    const categories = KnowledgeBaseService.getCategories();

    return ApiResponseHelper.success(res, { data: categories, count: categories.length }, 'Categories retrieved successfully');
  });

  /**
   * GET /api/knowledge-base/categories/:id
   * Get category by ID
   */
  static getCategory = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const category = KnowledgeBaseService.getCategoryById(id);

    if (!category) {
      return ApiResponseHelper.notFound(res, 'Category not found');
    }

    const articles = KnowledgeBaseService.getAllArticles(id);

    return ApiResponseHelper.success(
      res,
      { data: { ...category, articles } },
      'Category retrieved successfully'
    );
  });

  /**
   * GET /api/knowledge-base/search
   * Search articles
   */
  static searchArticles = asyncHandler(async (req: Request, res: Response) => {
    const query = req.query.q as string;
    const limit = parseInt(req.query.limit as string) || 20;

    if (!query || !query.trim()) {
      return ApiResponseHelper.badRequest(res, 'Search query is required');
    }

    const results = KnowledgeBaseService.searchArticles(query, limit);

    return ApiResponseHelper.success(res, { data: results, count: results.length }, 'Search completed successfully');
  });

  /**
   * GET /api/knowledge-base/popular
   * Get popular articles
   */
  static getPopularArticles = asyncHandler(async (req: Request, res: Response) => {
    const limit = parseInt(req.query.limit as string) || 4;

    const articles = KnowledgeBaseService.getPopularArticles(limit);

    return ApiResponseHelper.success(res, { data: articles, count: articles.length }, 'Popular articles retrieved successfully');
  });
}

