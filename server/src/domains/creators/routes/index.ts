import { Router } from 'express';
import { CreatorController } from '../controllers/creatorController';
import { validate } from '../../../shared/middleware/validator';
import { creatorQuerySchema } from '../validators';
import { usernameParamSchema } from '../../../shared/validators';

const router = Router();

/**
 * @swagger
 * /api/v1/creators:
 *   get:
 *     summary: Get creators
 *     description: Retrieve a list of creators with optional filters and sorting
 *     tags: [Creators]
 *     parameters:
 *       - in: query
 *         name: verified
 *         schema:
 *           type: string
 *           enum: [true, false]
 *         description: Filter by verification status
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [earnings, designs, sales, recent]
 *         description: Sort order
 *         example: "earnings"
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for creator username or name
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Items per page
 *     responses:
 *       200:
 *         description: List of creators retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.get(
  '/creators',
  validate({ query: creatorQuerySchema }),
  CreatorController.getAll
);

/**
 * @swagger
 * /api/v1/creators/top:
 *   get:
 *     summary: Get top creators
 *     description: Retrieve top creators ranked by performance metrics
 *     tags: [Creators]
 *     responses:
 *       200:
 *         description: Top creators retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.get('/creators/top', CreatorController.getTop);

/**
 * @swagger
 * /api/v1/creators/{username}:
 *   get:
 *     summary: Get creator by username
 *     description: Retrieve detailed information about a specific creator by username
 *     tags: [Creators]
 *     parameters:
 *       - in: path
 *         name: username
 *         required: true
 *         schema:
 *           type: string
 *         description: Creator username
 *         example: "designer123"
 *     responses:
 *       200:
 *         description: Creator information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: Creator not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  '/creators/:username',
  validate({ params: usernameParamSchema }),
  CreatorController.getByUsername
);

export default router;
