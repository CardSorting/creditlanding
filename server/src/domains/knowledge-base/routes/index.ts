import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { KnowledgeBaseController } from '../controllers/knowledgeBaseController';
import { validate } from '../../../shared/middleware/validator';
import {
  knowledgeBaseQuerySchema,
  knowledgeBaseSearchSchema,
  knowledgeBaseIdParamSchema,
} from '../validators';
import { RATE_LIMITS } from '../../../shared/constants';

const router = Router();

// Knowledge Base - with rate limiting for search
const knowledgeBaseSearchRateLimiter = rateLimit({
  windowMs: RATE_LIMITS.KNOWLEDGE_BASE_SEARCH_WINDOW_MS,
  max: RATE_LIMITS.KNOWLEDGE_BASE_SEARCH_MAX,
  message: 'Too many search requests. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * @swagger
 * /api/v1/knowledge-base/articles:
 *   get:
 *     summary: Get knowledge base articles
 *     description: Retrieve knowledge base articles with optional filters for category and featured status
 *     tags: [Knowledge Base]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           minLength: 1
 *           maxLength: 100
 *         description: Filter by category ID
 *       - in: query
 *         name: featured
 *         schema:
 *           type: string
 *           enum: [true, false]
 *         description: Filter featured articles
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Maximum number of articles to return
 *     responses:
 *       200:
 *         description: Articles retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.get(
  '/knowledge-base/articles',
  validate({ query: knowledgeBaseQuerySchema }),
  KnowledgeBaseController.getArticles
);

/**
 * @swagger
 * /api/v1/knowledge-base/articles/popular:
 *   get:
 *     summary: Get popular articles
 *     description: Retrieve most popular knowledge base articles
 *     tags: [Knowledge Base]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category ID
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Maximum number of articles to return
 *     responses:
 *       200:
 *         description: Popular articles retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.get(
  '/knowledge-base/articles/popular',
  validate({ query: knowledgeBaseQuerySchema }),
  KnowledgeBaseController.getPopularArticles
);

/**
 * @swagger
 * /api/v1/knowledge-base/articles/{id}:
 *   get:
 *     summary: Get article by ID
 *     description: Retrieve a specific knowledge base article by its ID
 *     tags: [Knowledge Base]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           minLength: 1
 *           maxLength: 200
 *         description: Article ID
 *         example: "getting-started"
 *     responses:
 *       200:
 *         description: Article retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: Article not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  '/knowledge-base/articles/:id',
  validate({ params: knowledgeBaseIdParamSchema }),
  KnowledgeBaseController.getArticle
);

/**
 * @swagger
 * /api/v1/knowledge-base/articles/{id}/related:
 *   get:
 *     summary: Get related articles
 *     description: Retrieve articles related to the specified article
 *     tags: [Knowledge Base]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Article ID
 *         example: "getting-started"
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Maximum number of related articles to return
 *     responses:
 *       200:
 *         description: Related articles retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: Article not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  '/knowledge-base/articles/:id/related',
  validate({ params: knowledgeBaseIdParamSchema, query: knowledgeBaseQuerySchema }),
  KnowledgeBaseController.getRelatedArticles
);

/**
 * @swagger
 * /api/v1/knowledge-base/categories:
 *   get:
 *     summary: Get knowledge base categories
 *     description: Retrieve all knowledge base categories
 *     tags: [Knowledge Base]
 *     responses:
 *       200:
 *         description: Categories retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.get('/knowledge-base/categories', KnowledgeBaseController.getCategories);

/**
 * @swagger
 * /api/v1/knowledge-base/categories/{id}:
 *   get:
 *     summary: Get category by ID
 *     description: Retrieve a specific knowledge base category with its articles
 *     tags: [Knowledge Base]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Category ID
 *         example: "tutorials"
 *     responses:
 *       200:
 *         description: Category retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: Category not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  '/knowledge-base/categories/:id',
  validate({ params: knowledgeBaseIdParamSchema }),
  KnowledgeBaseController.getCategory
);

/**
 * @swagger
 * /api/v1/knowledge-base/search:
 *   get:
 *     summary: Search knowledge base articles
 *     description: Search knowledge base articles by query string. Rate limited to 30 requests per minute.
 *     tags: [Knowledge Base]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *           minLength: 1
 *           maxLength: 200
 *         description: Search query
 *         example: "how to create designs"
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 20
 *         description: Maximum number of results to return
 *     responses:
 *       200:
 *         description: Search results retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Bad request - invalid search query
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       429:
 *         description: Too many requests - rate limit exceeded
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  '/knowledge-base/search',
  knowledgeBaseSearchRateLimiter,
  validate({ query: knowledgeBaseSearchSchema }),
  KnowledgeBaseController.searchArticles
);

export default router;
