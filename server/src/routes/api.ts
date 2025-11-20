import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { CreatorController } from '../controllers/creatorController';
import { DesignController } from '../controllers/designController';
import { UserDesignController } from '../controllers/userDesignController';
import { StatsController } from '../controllers/statsController';
import { ContentController } from '../controllers/contentController';
import { ContactController } from '../controllers/contactController';
import { HealthController } from '../controllers/healthController';
import { GeminiController } from '../controllers/geminiController';
import { requireRoles } from '../middleware/auth';
import { MarketplaceController } from '../controllers/marketplaceController';
import { AdminController } from '../controllers/adminController';
import { KnowledgeBaseController } from '../controllers/knowledgeBaseController';
import { validate } from '../middleware/validator';
import {
  creatorQuerySchema,
  designQuerySchema,
  testimonialQuerySchema,
  contactFormSchema,
  usernameParamSchema,
  idParamSchema,
  geminiImageGenerationSchema,
  userDesignCreateSchema,
  userDesignQuerySchema,
  marketplaceListingCreateSchema,
  marketplacePurchaseSchema,
  knowledgeBaseQuerySchema,
  knowledgeBaseSearchSchema,
  knowledgeBaseIdParamSchema,
} from '../validators';
import { ApiResponseHelper } from '../utils/response';
import { validateRequestSize } from '../middleware/requestSizeValidator';

const router = Router();

// Health check
router.get('/health', HealthController.check);

// API info
router.get('/', (_req, res) => {
  ApiResponseHelper.success(res, {
    message: 'Welcome to GAL-X API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      creators: '/api/creators',
      designs: '/api/designs',
      stats: '/api/stats',
      testimonials: '/api/testimonials',
      faq: '/api/faq',
      pricing: '/api/pricing',
      knowledgeBase: '/api/knowledge-base',
      gemini: '/api/gemini/generate-image',
    },
  });
});

// Stats
router.get('/stats', StatsController.getPlatformStats);

// Creators
router.get(
  '/creators',
  validate({ query: creatorQuerySchema }),
  CreatorController.getAll
);

router.get(
  '/creators/top',
  CreatorController.getTop
);

router.get(
  '/creators/:username',
  validate({ params: usernameParamSchema }),
  CreatorController.getByUsername
);

// Designs
router.get(
  '/designs',
  validate({ query: designQuerySchema }),
  DesignController.getAll
);

router.get(
  '/designs/stats',
  DesignController.getStats
);

router.get(
  '/designs/:id',
  validate({ params: idParamSchema }),
  DesignController.getById
);

// User Designs (requires authentication)
router.post(
  '/designs/my',
  validate({ body: userDesignCreateSchema }),
  UserDesignController.create
);

router.get(
  '/designs/my',
  validate({ query: userDesignQuerySchema }),
  UserDesignController.getMyDesigns
);

router.get(
  '/designs/my/stats',
  UserDesignController.getMyStats
);

router.get(
  '/designs/my/purchased',
  UserDesignController.getPurchasedDesigns
);

router.get(
  '/designs/my/:id',
  validate({ params: idParamSchema }),
  UserDesignController.getById
);

router.delete(
  '/designs/my/:id',
  validate({ params: idParamSchema }),
  UserDesignController.delete
);

// Marketplace (credit-based)
router.get('/marketplace/listings', MarketplaceController.getListings);

router.post(
  '/marketplace/listings',
  validate({ body: marketplaceListingCreateSchema }),
  MarketplaceController.createListing
);

router.post(
  '/marketplace/purchase',
  validate({ body: marketplacePurchaseSchema }),
  MarketplaceController.purchase
);

router.get('/marketplace/wallet', MarketplaceController.wallet);

router.post(
  '/marketplace/credits/claim',
  MarketplaceController.claimCredits
);

// Content
router.get(
  '/testimonials',
  validate({ query: testimonialQuerySchema }),
  ContentController.getTestimonials
);

router.get('/faq', ContentController.getFAQ);
router.get('/pricing', ContentController.getPricing);

// Knowledge Base - with rate limiting for search
const knowledgeBaseSearchRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // 30 searches per minute
  message: 'Too many search requests. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Knowledge Base routes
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

// Contact
router.post(
  '/contact',
  validate({ body: contactFormSchema }),
  ContactController.submitContact
);

// Gemini Image Generation - with stricter rate limiting and size validation
const geminiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 requests per windowMs
  message: 'Too many image generation requests. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false, // Count all requests, including successful ones
});

router.post(
  '/gemini/generate-image',
  geminiRateLimiter,
  validateRequestSize(5 * 1024 * 1024), // 5MB limit for request body
  validate({ body: geminiImageGenerationSchema }),
  GeminiController.generateImage
);

// Admin diagnostics (RBAC protected)
router.get(
  '/admin/health',
  requireRoles('admin'),
  AdminController.health
);

// Admin observability: log level
router.get(
  '/admin/log-level',
  requireRoles('admin'),
  AdminController.getLogLevel
);

export default router;
