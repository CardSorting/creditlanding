import { Router } from 'express';
import { HealthController } from '../controllers/healthController';

const router = Router();

/**
 * @swagger
 * /api/v1/health:
 *   get:
 *     summary: Health check
 *     description: Returns the health status of the API including uptime, environment, and version information
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API is healthy
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *             example:
 *               success: true
 *               data:
 *                 status: healthy
 *                 timestamp: "2024-01-01T00:00:00.000Z"
 *                 uptime: 3600
 *                 environment: development
 *                 version: "1.0.0"
 *               message: Health check passed
 *               timestamp: "2024-01-01T00:00:00.000Z"
 */
router.get('/health', HealthController.check);
router.get('/health/ready', HealthController.ready);

export default router;
