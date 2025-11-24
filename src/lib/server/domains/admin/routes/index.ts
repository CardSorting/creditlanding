import { Router } from 'express';
import { AdminController } from '../controllers/adminController';
import { requireRoles } from '../../../shared/middleware/auth';

const router = Router();

/**
 * @swagger
 * /api/v1/admin/health:
 *   get:
 *     summary: Admin health diagnostics
 *     description: Get detailed health information for administrators. Requires admin role.
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin health information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *             example:
 *               success: true
 *               data:
 *                 status: ok
 *                 timestamp: "2024-01-01T00:00:00.000Z"
 *                 environment: production
 *                 version: "1.0.0"
 *               message: "Admin health check passed"
 *               timestamp: "2024-01-01T00:00:00.000Z"
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - admin role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/admin/health', requireRoles('admin'), AdminController.health);

/**
 * @swagger
 * /api/v1/admin/log-level:
 *   get:
 *     summary: Get log level configuration
 *     description: Retrieve current logging level configuration. Requires admin role.
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Log level configuration retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *             example:
 *               success: true
 *               data:
 *                 level: "info"
 *                 format: "json"
 *               message: "Log level retrieved"
 *               timestamp: "2024-01-01T00:00:00.000Z"
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Forbidden - admin role required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/admin/log-level', requireRoles('admin'), AdminController.getLogLevel);

export default router;
