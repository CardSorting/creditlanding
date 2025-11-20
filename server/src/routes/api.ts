import { Router } from 'express';
import { CreatorController } from '../controllers/creatorController';
import { DesignController } from '../controllers/designController';
import { StatsController } from '../controllers/statsController';
import { ContentController } from '../controllers/contentController';
import { ContactController } from '../controllers/contactController';
import { HealthController } from '../controllers/healthController';
import { validate } from '../middleware/validator';
import {
  creatorQuerySchema,
  designQuerySchema,
  testimonialQuerySchema,
  contactFormSchema,
  usernameParamSchema,
  idParamSchema,
} from '../validators';
import { ApiResponseHelper } from '../utils/response';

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

// Content
router.get(
  '/testimonials',
  validate({ query: testimonialQuerySchema }),
  ContentController.getTestimonials
);

router.get('/faq', ContentController.getFAQ);
router.get('/pricing', ContentController.getPricing);

// Contact
router.post(
  '/contact',
  validate({ body: contactFormSchema }),
  ContactController.submitContact
);

export default router;
