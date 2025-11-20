import { Router } from 'express';
import marketplaceRoutes from '../../domains/marketplace/routes';
import designsRoutes from '../../domains/designs/routes';
import creatorsRoutes from '../../domains/creators/routes';
import knowledgeBaseRoutes from '../../domains/knowledge-base/routes';
import contentRoutes from '../../domains/content/routes';
import geminiRoutes from '../../domains/gemini/routes';
import adminRoutes from '../../domains/admin/routes';
import healthRoutes from '../../domains/health/routes';
import ordersRoutes from '../../domains/orders/routes';
import { ApiResponseHelper } from '../../shared/utils/response';
import { API_VERSIONS } from '../../shared/constants';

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
router.use(marketplaceRoutes);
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
    message: 'Welcome to GAL-X API',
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
