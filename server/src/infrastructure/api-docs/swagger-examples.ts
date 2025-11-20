/**
 * Swagger documentation examples
 * Add JSDoc comments to your routes to automatically generate Swagger docs
 */

/**
 * @swagger
 * /api/v1/health:
 *   get:
 *     summary: Health check
 *     description: Returns the health status of the API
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
 */

/**
 * @swagger
 * /api/v1/stats:
 *   get:
 *     summary: Get platform statistics
 *     description: Returns platform-wide statistics
 *     tags: [Content]
 *     responses:
 *       200:
 *         description: Platform statistics
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */

/**
 * @swagger
 * /api/v1/marketplace/listings:
 *   get:
 *     summary: Get marketplace listings
 *     description: Retrieve marketplace listings with optional filters
 *     tags: [Marketplace]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, sold, inactive]
 *         description: Filter by listing status
 *       - in: query
 *         name: sellerId
 *         schema:
 *           type: string
 *         description: Filter by seller ID
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Items per page
 *     responses:
 *       200:
 *         description: List of marketplace listings
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Bad request
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   post:
 *     summary: Create a marketplace listing
 *     description: Create a new marketplace listing
 *     tags: [Marketplace]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - designSetId
 *               - title
 *               - priceCredits
 *             properties:
 *               designSetId:
 *                 type: string
 *                 format: uuid
 *                 description: Design set ID
 *               title:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 255
 *                 description: Listing title
 *               description:
 *                 type: string
 *                 maxLength: 5000
 *                 description: Listing description
 *               priceCredits:
 *                 type: integer
 *                 minimum: 1
 *                 description: Price in credits
 *               sellerHandle:
 *                 type: string
 *                 maxLength: 100
 *                 description: Seller handle
 *               stockLimit:
 *                 type: integer
 *                 nullable: true
 *                 description: Stock limit (null for unlimited)
 *     responses:
 *       201:
 *         description: Listing created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /api/v1/marketplace/listings/{listingId}/purchase:
 *   post:
 *     summary: Purchase a marketplace listing
 *     description: Purchase a marketplace listing
 *     tags: [Marketplace]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: listingId
 *         required: true
 *         schema:
 *           type: string
 *         description: Listing ID
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               idempotencyKey:
 *                 type: string
 *                 format: uuid
 *                 description: Idempotency key for duplicate request prevention
 *     responses:
 *       200:
 *         description: Purchase completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Listing not found
 */

/**
 * @swagger
 * /api/v1/designs:
 *   get:
 *     summary: Get designs
 *     description: Retrieve designs with optional filters
 *     tags: [Designs]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category
 *       - in: query
 *         name: featured
 *         schema:
 *           type: string
 *           enum: [true, false]
 *         description: Filter featured designs
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [popular, sales, price, recent]
 *         description: Sort order
 *     responses:
 *       200:
 *         description: List of designs
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */

/**
 * @swagger
 * /api/v1/creators:
 *   get:
 *     summary: Get creators
 *     description: Retrieve creators with optional filters
 *     tags: [Creators]
 *     parameters:
 *       - in: query
 *         name: verified
 *         schema:
 *           type: string
 *           enum: [true, false]
 *         description: Filter verified creators
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [earnings, designs, sales, recent]
 *         description: Sort order
 *     responses:
 *       200:
 *         description: List of creators
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 */

