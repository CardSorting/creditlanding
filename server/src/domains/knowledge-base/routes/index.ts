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

router.get(
  '/knowledge-base/articles',
  validate({ query: knowledgeBaseQuerySchema }),
  KnowledgeBaseController.getArticles
);

router.get(
  '/knowledge-base/articles/popular',
  validate({ query: knowledgeBaseQuerySchema }),
  KnowledgeBaseController.getPopularArticles
);

router.get(
  '/knowledge-base/articles/:id',
  validate({ params: knowledgeBaseIdParamSchema }),
  KnowledgeBaseController.getArticle
);

router.get(
  '/knowledge-base/articles/:id/related',
  validate({ params: knowledgeBaseIdParamSchema, query: knowledgeBaseQuerySchema }),
  KnowledgeBaseController.getRelatedArticles
);

router.get('/knowledge-base/categories', KnowledgeBaseController.getCategories);

router.get(
  '/knowledge-base/categories/:id',
  validate({ params: knowledgeBaseIdParamSchema }),
  KnowledgeBaseController.getCategory
);

router.get(
  '/knowledge-base/search',
  knowledgeBaseSearchRateLimiter,
  validate({ query: knowledgeBaseSearchSchema }),
  KnowledgeBaseController.searchArticles
);

export default router;

