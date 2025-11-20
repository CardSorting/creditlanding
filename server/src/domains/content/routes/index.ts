import { Router } from 'express';
import { ContentController } from '../controllers/contentController';
import { ContactController } from '../controllers/contactController';
import { StatsController } from '../controllers/statsController';
import { validate } from '../../../shared/middleware/validator';
import { testimonialQuerySchema, contactFormSchema } from '../validators';

const router = Router();

// Stats
router.get('/stats', StatsController.getPlatformStats);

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

