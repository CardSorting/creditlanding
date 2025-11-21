import { Router } from 'express';
import marketplaceRoutes from '../../domains/marketplace/routes/index.js';
import dropsRoutes from '../../domains/drops/routes/index.js';
import designsRoutes from '../../domains/designs/routes/index.js';
import creatorsRoutes from '../../domains/creators/routes/index.js';
import knowledgeBaseRoutes from '../../domains/knowledge-base/routes/index.js';
import contentRoutes from '../../domains/content/routes/index.js';
import geminiRoutes from '../../domains/gemini/routes/index.js';
import adminRoutes from '../../domains/admin/routes/index.js';
import healthRoutes from '../../domains/health/routes/index.js';
import ordersRoutes from '../../domains/orders/routes/index.js';
import creditRoutes from '../../domains/credits/routes/index.js';
import { ApiResponseHelper } from '../../shared/utils/response.js';
import { API_VERSIONS } from '../../shared/constants/index.js';

const router = Router();

/**
 * @swagger
 * /api/v1:
 *   get:
 *     summary: API information
 *     description: Get API version information and available endpoints
 *     tags: []
 *     responses:
 *       200:
 *         description: API information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */

// Health check (available at root level)
router.use(healthRoutes);

// Domain routes
router.use('/marketplace', marketplaceRoutes);
router.use('/drops', dropsRoutes); // SEPARATE from marketplace
router.use('/credits', creditRoutes); // Centralized credits domain
router.use(designsRoutes);
router.use(creatorsRoutes);
router.use(knowledgeBaseRoutes);
router.use(contentRoutes);
router.use(geminiRoutes);
router.use(adminRoutes);
router.use(ordersRoutes);

// API info endpoint
router.get('/', (_req, res) => {
  ApiResponseHelper.success(res, {
    message: 'Welcome to GALX API',
    version: API_VERSIONS.V1,
    endpoints: {
      health: '/api/v1/health',
      creators: '/api/v1/creators',
      designs: '/api/v1/designs',
      stats: '/api/v1/stats',
      testimonials: '/api/v1/testimonials',
      faq: '/api/v1/faq',
      pricing: '/api/v1/pricing',
      knowledgeBase: '/api/v1/knowledge-base',
      gemini: '/api/v1/gemini/generate-image',
      marketplace: '/api/v1/marketplace',
    },
  });
});

export default router;
