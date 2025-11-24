import { Router } from 'express';
import { ListingController } from '../controllers/listingController';
import { SellerController } from '../controllers/sellerController';
import { TagController } from '../controllers/tagController';
import { RecommendationController } from '../controllers/recommendationController';
import { validate } from '../../../shared/middleware/validator';
import {
  marketplaceListingCreateSchema,
  marketplacePurchaseBodySchema,
} from '../validators/marketplace';
import { idParamSchema } from '../../../shared/validators';

const router = Router();

/**
 * @swagger
 * /api/v1/marketplace/listings:
 *   get:
 *     summary: Get marketplace listings
 *     description: Retrieve marketplace listings with optional filters for status, seller, and search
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
 *           format: uuid
 *         description: Filter by seller ID
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for listing title or description
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: List of marketplace listings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Bad request - invalid query parameters
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   post:
 *     summary: Create a marketplace listing
 *     description: Create a new marketplace listing for selling designs. Requires authentication.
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
 *                 description: Design set ID to list
 *                 example: "123e4567-e89b-12d3-a456-426614174000"
 *               title:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 255
 *                 description: Listing title
 *                 example: "Premium Design Pack"
 *               description:
 *                 type: string
 *                 maxLength: 5000
 *                 description: Detailed listing description
 *                 example: "A collection of premium designs..."
 *               priceCredits:
 *                 type: integer
 *                 minimum: 1
 *                 description: Price in credits
 *                 example: 100
 *               sellerHandle:
 *                 type: string
 *                 maxLength: 100
 *                 description: Optional seller handle/username
 *                 example: "designer123"
 *               stockLimit:
 *                 type: integer
 *                 nullable: true
 *                 minimum: 1
 *                 description: Maximum number of sales allowed (null for unlimited)
 *                 example: 50
 *     responses:
 *       201:
 *         description: Listing created successfully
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
 */
router.get('/listings', ListingController.getListings);

router.post(
  '/listings',
  validate({ body: marketplaceListingCreateSchema }),
  ListingController.createListing
);

/**
 * @swagger
 * /api/v1/marketplace/listings/{listingId}/purchase:
 *   post:
 *     summary: Purchase a marketplace listing
 *     description: Purchase a marketplace listing. Requires authentication and sufficient credits.
 *     tags: [Marketplace]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: listingId
 *         required: true
 *         schema:
 *           type: string
 *         description: Listing ID to purchase
 *         example: "123e4567-e89b-12d3-a456-426614174000"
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
 *                 description: Idempotency key to prevent duplicate purchases
 *                 example: "123e4567-e89b-12d3-a456-426614174001"
 *     responses:
 *       200:
 *         description: Purchase completed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Bad request - invalid listing or insufficient credits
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
 *       404:
 *         description: Listing not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
  '/listings/:listingId/purchase',
  validate({ params: idParamSchema, body: marketplacePurchaseBodySchema }),
  ListingController.purchaseListing
);

/**
 * @swagger
 * /api/v1/marketplace/drops/upcoming:
 *   get:
 *     summary: Get upcoming drops
 *     description: Retrieve scheduled drops that haven't started yet (for countdown/anticipation)
 *     tags: [Marketplace, Drops]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Maximum number of drops to return
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of drops to skip
 *     responses:
 *       200:
 *         description: Upcoming drops retrieved successfully
 */
// DROP ROUTES MOVED TO /api/v1/drops (separate domain)
// See src/lib/server/domains/drops/routes/index.ts

/**
 * @swagger
 * /api/v1/marketplace/seller/wallet:
 *   get:
 *     summary: Get seller wallet
 *     description: Retrieve wallet information including credit balance and transaction history. Requires authentication.
 *     tags: [Marketplace]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Wallet information retrieved successfully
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
router.get('/seller/wallet', SellerController.getWallet);

/**
 * @swagger
 * /api/v1/marketplace/seller/listings:
 *   get:
 *     summary: Get seller's listings
 *     description: Retrieve all listings created by the authenticated seller
 *     tags: [Marketplace]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Seller listings retrieved successfully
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
router.get('/seller/listings', SellerController.getMyListings);

/**
 * @swagger
 * /api/v1/marketplace/seller/credits/claim:
 *   post:
 *     summary: Claim credits from wallet
 *     description: Claim available credits from wallet balance. Requires authentication.
 *     tags: [Marketplace]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Credits claimed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       400:
 *         description: Bad request - no credits available or invalid request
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
 */
router.post('/seller/credits/claim', SellerController.claimCredits);

/**
 * @swagger
 * /api/v1/marketplace/tags:
 *   get:
 *     summary: Get marketplace tags
 *     description: Retrieve tags with optional filtering by category, search, and sorting
 *     tags: [Marketplace]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter tags by category
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search tags by name or display name
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 50
 *         description: Maximum number of tags to return
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, usage_count, created_at]
 *           default: usage_count
 *         description: Field to sort by
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *     responses:
 *       200:
 *         description: Tags retrieved successfully
 *   post:
 *     summary: Create a new tag
 *     description: Create a new tag for categorizing listings. Requires authentication.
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
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *                 description: Tag name (will be normalized)
 *               displayName:
 *                 type: string
 *                 maxLength: 50
 *                 description: Display name for the tag
 *               category:
 *                 type: string
 *                 maxLength: 50
 *                 description: Tag category
 *     responses:
 *       201:
 *         description: Tag created successfully
 */
router.get('/tags', TagController.getTags);
router.post('/tags', TagController.createTag);

/**
 * @swagger
 * /api/v1/marketplace/tags/popular:
 *   get:
 *     summary: Get popular tags
 *     description: Retrieve the most used tags in the marketplace
 *     tags: [Marketplace]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: Maximum number of tags to return
 *     responses:
 *       200:
 *         description: Popular tags retrieved successfully
 */
router.get('/tags/popular', TagController.getPopularTags);

/**
 * @swagger
 * /api/v1/marketplace/tags/{identifier}:
 *   get:
 *     summary: Get a tag by ID or name
 *     description: Retrieve a single tag by its ID or normalized name
 *     tags: [Marketplace]
 *     parameters:
 *       - in: path
 *         name: identifier
 *         required: true
 *         schema:
 *           type: string
 *         description: Tag ID (UUID) or normalized name
 *     responses:
 *       200:
 *         description: Tag retrieved successfully
 *       404:
 *         description: Tag not found
 *   patch:
 *     summary: Update a tag
 *     description: Update tag display name or category. Requires authentication.
 *     tags: [Marketplace]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tagId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Tag ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               displayName:
 *                 type: string
 *                 maxLength: 50
 *               category:
 *                 type: string
 *                 nullable: true
 *                 maxLength: 50
 *     responses:
 *       200:
 *         description: Tag updated successfully
 *       404:
 *         description: Tag not found
 */
router.get('/tags/:identifier', TagController.getTag);
router.patch('/tags/:tagId', TagController.updateTag);

/**
 * @swagger
 * /api/v1/marketplace/recommendations:
 *   get:
 *     summary: Get personalized recommendations
 *     description: Get personalized listing recommendations for the authenticated user
 *     tags: [Marketplace]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: listingId
 *         schema:
 *           type: string
 *         description: Optional listing ID for content-based recommendations
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [hybrid, collaborative, content, trending, personalized]
 *           default: hybrid
 *         description: Recommendation type
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *         description: Maximum number of recommendations
 *     responses:
 *       200:
 *         description: Recommendations retrieved successfully
 *       401:
 *         description: Unauthorized - authentication required
 */
router.get('/recommendations', RecommendationController.getRecommendations);

/**
 * @swagger
 * /api/v1/marketplace/recommendations/for-listing/{listingId}:
 *   get:
 *     summary: Get recommendations for a specific listing
 *     description: Get content-based or hybrid recommendations for a specific listing
 *     tags: [Marketplace]
 *     parameters:
 *       - in: path
 *         name: listingId
 *         required: true
 *         schema:
 *           type: string
 *         description: Listing ID
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 10
 *         description: Maximum number of recommendations
 *     responses:
 *       200:
 *         description: Recommendations retrieved successfully
 */
router.get('/recommendations/for-listing/:listingId', RecommendationController.getListingRecommendations);

/**
 * @swagger
 * /api/v1/marketplace/recommendations/trending:
 *   get:
 *     summary: Get trending listings
 *     description: Get trending listings based on recent sales
 *     tags: [Marketplace]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 50
 *           default: 20
 *         description: Maximum number of recommendations
 *     responses:
 *       200:
 *         description: Trending listings retrieved successfully
 */
router.get('/recommendations/trending', RecommendationController.getTrending);

export default router;
