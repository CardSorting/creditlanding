import { Router } from 'express';
import { CreatorController } from '../controllers/creatorController';
import { ListingManagementController } from '../controllers/listingManagementController';
import { validate } from '../../../shared/middleware/validator';
import { creatorQuerySchema } from '../validators';
import { updateListingSchema, bulkUpdateStatusSchema, getCreatorListingsQuerySchema } from '../validators/listingManagement';
import { usernameParamSchema, idParamSchema } from '../../../shared/validators';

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

/**
 * @swagger
 * /api/v1/creators/listings:
 *   get:
 *     summary: Get creator's listings with stats
 *     description: Retrieve all listings created by the authenticated creator with analytics and statistics
 *     tags: [Creators]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, paused, sold_out, inactive]
 *         description: Filter by listing status
 *       - in: query
 *         name: includeDeleted
 *         schema:
 *           type: string
 *           enum: [true, false]
 *         description: Include soft-deleted listings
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
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [created_at, updated_at, total_sales, price_credits]
 *           default: updated_at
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
 *         description: Creator listings retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *       401:
 *         description: Unauthorized - authentication required
 */
router.get(
  '/creators/listings',
  validate({ query: getCreatorListingsQuerySchema }),
  ListingManagementController.getMyListings
);

/**
 * @swagger
 * /api/v1/creators/listings/{listingId}:
 *   get:
 *     summary: Get a single creator listing with stats
 *     description: Retrieve detailed information about a specific listing owned by the creator
 *     tags: [Creators]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: listingId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Listing ID
 *     responses:
 *       200:
 *         description: Listing retrieved successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Listing not found
 *   patch:
 *     summary: Update a creator listing
 *     description: Update listing details such as title, description, price, status, or stock limit
 *     tags: [Creators]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: listingId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Listing ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 255
 *               description:
 *                 type: string
 *                 maxLength: 5000
 *               priceCredits:
 *                 type: integer
 *                 minimum: 10
 *                 maximum: 100000
 *               status:
 *                 type: string
 *                 enum: [active, paused, sold_out]
 *               stockLimit:
 *                 type: integer
 *                 nullable: true
 *                 minimum: 1
 *     responses:
 *       200:
 *         description: Listing updated successfully
 *       400:
 *         description: Bad request - validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - not the listing owner
 *       404:
 *         description: Listing not found
 *   delete:
 *     summary: Delete a creator listing
 *     description: Soft delete a listing owned by the creator
 *     tags: [Creators]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: listingId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Listing ID
 *     responses:
 *       204:
 *         description: Listing deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - not the listing owner
 *       404:
 *         description: Listing not found
 */
router.get(
  '/creators/listings/:listingId',
  validate({ params: idParamSchema }),
  ListingManagementController.getMyListing
);

router.patch(
  '/creators/listings/:listingId',
  validate({ params: idParamSchema, body: updateListingSchema }),
  ListingManagementController.updateListing
);

router.delete(
  '/creators/listings/:listingId',
  validate({ params: idParamSchema }),
  ListingManagementController.deleteListing
);

/**
 * @swagger
 * /api/v1/creators/listings/bulk-update-status:
 *   post:
 *     summary: Bulk update listing statuses
 *     description: Update the status (active/paused) for multiple listings at once
 *     tags: [Creators]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - listingIds
 *               - status
 *             properties:
 *               listingIds:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: uuid
 *                 minItems: 1
 *                 maxItems: 50
 *                 description: Array of listing IDs to update
 *               status:
 *                 type: string
 *                 enum: [active, paused]
 *                 description: New status for the listings
 *     responses:
 *       200:
 *         description: Listing statuses updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 updated:
 *                   type: integer
 *                   description: Number of listings successfully updated
 *                 failed:
 *                   type: integer
 *                   description: Number of listings that failed to update
 *       400:
 *         description: Bad request - validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - not the owner of some listings
 */
router.post(
  '/creators/listings/bulk-update-status',
  validate({ body: bulkUpdateStatusSchema }),
  ListingManagementController.bulkUpdateStatus
);

export default router;
