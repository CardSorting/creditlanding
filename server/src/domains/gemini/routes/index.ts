import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { GeminiController } from '../controllers/geminiController';
import { validate } from '../../../shared/middleware/validator';
import { geminiImageGenerationSchema } from '../validators';
import { validateRequestSize } from '../../../shared/middleware/requestSizeValidator';
import { RATE_LIMITS, REQUEST_LIMITS } from '../../../shared/constants';

const router = Router();

// Gemini Image Generation - with stricter rate limiting and size validation
const geminiRateLimiter = rateLimit({
  windowMs: RATE_LIMITS.GEMINI_WINDOW_MS,
  max: RATE_LIMITS.GEMINI_MAX,
  message: 'Too many image generation requests. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
});

router.post(
  '/gemini/generate-image',
  geminiRateLimiter,
  validateRequestSize(REQUEST_LIMITS.GEMINI_REQUEST_SIZE),
  validate({ body: geminiImageGenerationSchema }),
  GeminiController.generateImage
);

export default router;

