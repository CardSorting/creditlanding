import { Router } from 'express';
import { ContentController } from '../controllers/contentController';
import { ContactController } from '../controllers/contactController';
import { StatsController } from '../controllers/statsController';
import { validate } from '../../../shared/middleware/validator';
import { testimonialQuerySchema, contactFormSchema } from '../validators';

const router = Router();

/**
 * @swagger
 * /api/v1/stats:
 *   get:
 *     summary: Get platform statistics
 *     description: Retrieve platform-wide statistics including user counts, design counts, and other metrics
 *     tags: [Content]
 *     responses:
 *       200:
 *         description: Platform statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.get('/stats', StatsController.getPlatformStats);

/**
 * @swagger
 * /api/v1/testimonials:
 *   get:
 *     summary: Get testimonials
 *     description: Retrieve customer testimonials with optional filters
 *     tags: [Content]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Maximum number of testimonials to return
 *       - in: query
 *         name: verified
 *         schema:
 *           type: string
 *           enum: [true, false]
 *         description: Filter verified testimonials
 *     responses:
 *       200:
 *         description: Testimonials retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.get(
  '/testimonials',
  validate({ query: testimonialQuerySchema }),
  ContentController.getTestimonials
);

/**
 * @swagger
 * /api/v1/faq:
 *   get:
 *     summary: Get FAQ
 *     description: Retrieve frequently asked questions
 *     tags: [Content]
 *     responses:
 *       200:
 *         description: FAQ retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.get('/faq', ContentController.getFAQ);

/**
 * @swagger
 * /api/v1/pricing:
 *   get:
 *     summary: Get pricing information
 *     description: Retrieve pricing plans and information
 *     tags: [Content]
 *     responses:
 *       200:
 *         description: Pricing information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.get('/pricing', ContentController.getPricing);

/**
 * @swagger
 * /api/v1/contact:
 *   post:
 *     summary: Submit contact form
 *     description: Submit a contact form message
 *     tags: [Content]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - message
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 100
 *                 description: Contact name
 *                 example: "John Doe"
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Contact email address
 *                 example: "john@example.com"
 *               subject:
 *                 type: string
 *                 maxLength: 200
 *                 description: Optional message subject
 *                 example: "Question about pricing"
 *               message:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 5000
 *                 description: Contact message
 *                 example: "I have a question about your service..."
 *     responses:
 *       200:
 *         description: Contact form submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Bad request - validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
  '/contact',
  validate({ body: contactFormSchema }),
  ContactController.submitContact
);

export default router;
