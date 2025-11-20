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

/**
 * @swagger
 * /api/v1/gemini/generate-image:
 *   post:
 *     summary: Generate image using Gemini AI
 *     description: Generate an image using Google Gemini AI. Rate limited to 10 requests per 15 minutes. Maximum request size is 5MB.
 *     tags: [Gemini]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - baseImageBase64
 *               - prompt
 *             properties:
 *               baseImageBase64:
 *                 type: string
 *                 format: data-url
 *                 description: Base64 encoded image data URL (must start with data:image/)
 *                 example: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
 *               overlayImageBase64:
 *                 type: string
 *                 format: data-url
 *                 nullable: true
 *                 description: Optional overlay image as base64 data URL
 *                 example: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
 *               prompt:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 5000
 *                 description: Image generation prompt (minimum 10 characters, cannot be only whitespace)
 *                 example: "Create a modern, minimalist design with blue and white colors"
 *     responses:
 *       200:
 *         description: Image generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *             example:
 *               success: true
 *               data:
 *                 imageUrl: "https://example.com/generated-image.png"
 *                 prompt: "Create a modern design"
 *               message: "Image generated successfully"
 *               timestamp: "2024-01-01T00:00:00.000Z"
 *       400:
 *         description: Bad request - validation error or invalid image data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       413:
 *         description: Request entity too large - exceeds 5MB limit
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       429:
 *         description: Too many requests - rate limit exceeded (10 requests per 15 minutes)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error - Gemini API error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
  '/gemini/generate-image',
  geminiRateLimiter,
  validateRequestSize(REQUEST_LIMITS.GEMINI_REQUEST_SIZE),
  validate({ body: geminiImageGenerationSchema }),
  GeminiController.generateImage
);

export default router;
