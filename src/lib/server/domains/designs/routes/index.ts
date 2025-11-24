import { Router } from 'express';
import { DesignController } from '../controllers/designController';
import { UserDesignController } from '../controllers/userDesignController';
import { validate } from '../../../shared/middleware/validator';
import {
  designQuerySchema,
  userDesignCreateSchema,
  userDesignQuerySchema,
} from '../validators';
import { idParamSchema } from '../../../shared/validators';

const router = Router();

/**
 * @swagger
 * /api/v1/designs:
 *   get:
 *     summary: Get designs
 *     description: Retrieve public designs with optional filters for category, featured status, trending, creator, and search
 *     tags: [Designs]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by design category
 *       - in: query
 *         name: featured
 *         schema:
 *           type: string
 *           enum: [true, false]
 *         description: Filter featured designs
 *       - in: query
 *         name: trending
 *         schema:
 *           type: string
 *           enum: [true, false]
 *         description: Filter trending designs
 *       - in: query
 *         name: creator
 *         schema:
 *           type: string
 *         description: Filter by creator username
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [popular, sales, price, recent]
 *         description: Sort order
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for design name or description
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
 *         description: List of designs retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.get(
  '/designs',
  validate({ query: designQuerySchema }),
  DesignController.getAll
);

/**
 * @swagger
 * /api/v1/designs/stats:
 *   get:
 *     summary: Get design statistics
 *     description: Retrieve platform-wide design statistics
 *     tags: [Designs]
 *     responses:
 *       200:
 *         description: Design statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */
router.get('/designs/stats', DesignController.getStats);

/**
 * @swagger
 * /api/v1/designs/{id}:
 *   get:
 *     summary: Get design by ID
 *     description: Retrieve a specific design by its ID
 *     tags: [Designs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Design ID
 *         example: "123e4567-e89b-12d3-a456-426614174000"
 *     responses:
 *       200:
 *         description: Design retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       404:
 *         description: Design not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  '/designs/:id',
  validate({ params: idParamSchema }),
  DesignController.getById
);

/**
 * @swagger
 * /api/v1/designs/my:
 *   post:
 *     summary: Create user design
 *     description: Create a new user design. Requires authentication.
 *     tags: [Designs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - imageDataUrl
 *               - variantType
 *               - designSetId
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 255
 *                 description: Design name
 *                 example: "My Custom Design"
 *               imageDataUrl:
 *                 type: string
 *                 format: data-url
 *                 description: Base64 encoded image data URL
 *                 example: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
 *               variantType:
 *                 type: string
 *                 enum: [alpha, beta]
 *                 description: Design variant type
 *                 example: "alpha"
 *               designSetId:
 *                 type: string
 *                 format: uuid
 *                 description: Design set ID
 *                 example: "123e4567-e89b-12d3-a456-426614174000"
 *               baseTemplateUrl:
 *                 type: string
 *                 format: uri
 *                 nullable: true
 *                 description: Base template URL
 *               overlayImageUrl:
 *                 type: string
 *                 format: uri
 *                 nullable: true
 *                 description: Overlay image URL
 *               prompt:
 *                 type: string
 *                 maxLength: 5000
 *                 nullable: true
 *                 description: Design generation prompt
 *     responses:
 *       201:
 *         description: Design created successfully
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
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   get:
 *     summary: Get user's designs
 *     description: Retrieve all designs created by the authenticated user
 *     tags: [Designs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: variantType
 *         schema:
 *           type: string
 *           enum: [alpha, beta]
 *         description: Filter by variant type
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: Maximum number of results
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           minimum: 0
 *         description: Number of results to skip
 *     responses:
 *       200:
 *         description: User designs retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
  '/designs/my',
  validate({ body: userDesignCreateSchema }),
  UserDesignController.create
);

router.get(
  '/designs/my',
  validate({ query: userDesignQuerySchema }),
  UserDesignController.getMyDesigns
);

/**
 * @swagger
 * /api/v1/designs/my/stats:
 *   get:
 *     summary: Get user design statistics
 *     description: Retrieve statistics for the authenticated user's designs
 *     tags: [Designs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User design statistics retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/designs/my/stats', UserDesignController.getMyStats);

/**
 * @swagger
 * /api/v1/designs/my/purchased:
 *   get:
 *     summary: Get purchased designs
 *     description: Retrieve all designs purchased by the authenticated user
 *     tags: [Designs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Purchased designs retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/designs/my/purchased', UserDesignController.getPurchasedDesigns);

/**
 * @swagger
 * /api/v1/designs/my/{id}:
 *   get:
 *     summary: Get user design by ID
 *     description: Retrieve a specific design created by the authenticated user
 *     tags: [Designs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Design ID
 *         example: "123e4567-e89b-12d3-a456-426614174000"
 *     responses:
 *       200:
 *         description: Design retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Design not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   delete:
 *     summary: Delete user design
 *     description: Delete a design created by the authenticated user
 *     tags: [Designs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Design ID to delete
 *         example: "123e4567-e89b-12d3-a456-426614174000"
 *     responses:
 *       200:
 *         description: Design deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       401:
 *         description: Unauthorized - authentication required
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Design not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get(
  '/designs/my/:id',
  validate({ params: idParamSchema }),
  UserDesignController.getById
);

router.delete(
  '/designs/my/:id',
  validate({ params: idParamSchema }),
  UserDesignController.delete
);

export default router;
