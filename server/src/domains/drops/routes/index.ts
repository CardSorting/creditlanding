/**
 * Drop Routes
 * All drop-related API endpoints
 * 
 * SEPARATED FROM MARKETPLACE - Drops are a distinct NFT-style system
 * Routes are under /api/v1/drops (not /api/v1/marketplace/drops)
 */

import { Router } from 'express';
import { DropController } from '../controllers/dropController';

const router = Router();

/**
 * @swagger
 * /api/v1/drops/upcoming:
 *   get:
 *     summary: Get upcoming drops
 *     description: Retrieve scheduled drops that haven't started yet (for countdown/anticipation)
 *     tags: [Drops]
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
router.get('/upcoming', DropController.getUpcomingDrops);

/**
 * @swagger
 * /api/v1/drops/live:
 *   get:
 *     summary: Get live drops
 *     description: Retrieve drops that are currently active and available for purchase
 *     tags: [Drops]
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
 *         description: Live drops retrieved successfully
 */
router.get('/live', DropController.getLiveDrops);

/**
 * @swagger
 * /api/v1/drops/seller/{sellerId}:
 *   get:
 *     summary: Get unique drops for a seller
 *     description: Retrieve unique drops for a seller (mirrors NFT mint uniqueness - one drop per design set). Returns only the most relevant drop per design_set_id, prioritizing live > upcoming > ended.
 *     tags: [Drops]
 *     parameters:
 *       - in: path
 *         name: sellerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Seller ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [all, live, upcoming, ended]
 *           default: all
 *         description: Filter drops by status
 *     responses:
 *       200:
 *         description: Unique seller drops retrieved successfully
 */
router.get('/seller/:sellerId', DropController.getSellerDrops);

/**
 * @swagger
 * /api/v1/drops/update-statuses:
 *   post:
 *     summary: Update drop statuses
 *     description: Manually trigger drop status updates (also runs automatically). Admin only recommended.
 *     tags: [Drops]
 *     responses:
 *       200:
 *         description: Drop statuses updated successfully
 */
router.post('/update-statuses', DropController.updateDropStatuses);

/**
 * @swagger
 * /api/v1/drops/collection:
 *   get:
 *     summary: Get user's drop collection (NFT-style wallet view)
 *     description: Retrieve all owned drop tokens for the authenticated user. Supports filtering by collection, rarity, and listing.
 *     tags: [Drops]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *         description: Maximum number of tokens to return
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of tokens to skip
 *       - in: query
 *         name: collectionName
 *         schema:
 *           type: string
 *         description: Filter by collection name
 *       - in: query
 *         name: rarity
 *         schema:
 *           type: string
 *           enum: [common, uncommon, rare, epic, legendary]
 *         description: Filter by rarity
 *       - in: query
 *         name: listingId
 *         schema:
 *           type: string
 *         description: Filter by specific listing ID
 *     responses:
 *       200:
 *         description: Collection retrieved successfully
 *       401:
 *         description: Authentication required
 */
router.get('/collection', DropController.getMyCollection);

/**
 * @swagger
 * /api/v1/drops/collection/stats:
 *   get:
 *     summary: Get collection statistics
 *     description: Get statistics about the user's drop collection (total tokens, collections, rarity breakdown)
 *     tags: [Drops]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Collection statistics retrieved successfully
 *       401:
 *         description: Authentication required
 */
router.get('/collection/stats', DropController.getCollectionStats);

/**
 * @swagger
 * /api/v1/drops/collection/{tokenId}:
 *   get:
 *     summary: Get ownership token details
 *     description: Retrieve detailed information about a specific ownership token
 *     tags: [Drops]
 *     parameters:
 *       - in: path
 *         name: tokenId
 *         required: true
 *         schema:
 *           type: string
 *         description: Ownership token ID
 *     responses:
 *       200:
 *         description: Ownership token retrieved successfully
 *       400:
 *         description: Token not found
 */
router.get('/collection/:tokenId', DropController.getOwnershipToken);

/**
 * @swagger
 * /api/v1/drops/{listingId}/tokens:
 *   get:
 *     summary: Get all tokens for a drop
 *     description: Retrieve all ownership tokens minted for a specific drop listing
 *     tags: [Drops]
 *     parameters:
 *       - in: path
 *         name: listingId
 *         required: true
 *         schema:
 *           type: string
 *         description: Drop listing ID
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 100
 *         description: Maximum number of tokens to return
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of tokens to skip
 *     responses:
 *       200:
 *         description: Drop tokens retrieved successfully
 */
router.get('/:listingId/tokens', DropController.getDropTokens);

// ============================================
// NFT-Style Features: User Lookup (for transfers)
// ============================================

/**
 * @swagger
 * /api/v1/drops/users/search:
 *   get:
 *     summary: Search users for transfer recipient
 *     description: Search users by username/handle to find transfer recipients
 *     tags: [Drops]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Search query (username/handle)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Maximum number of results
 *     responses:
 *       200:
 *         description: Users found
 */
router.get('/users/search', DropController.searchUsers);

/**
 * @swagger
 * /api/v1/drops/users/{userId}:
 *   get:
 *     summary: Lookup user by ID
 *     description: Validate that a user exists (for transfer recipient validation)
 *     tags: [Drops]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User found
 *       404:
 *         description: User not found
 */
router.get('/users/:userId', DropController.lookupUser);

// ============================================
// NFT-Style Features: Transfer & Activity
// ============================================

/**
 * @swagger
 * /api/v1/drops/collection/{tokenId}/transfer:
 *   post:
 *     summary: Transfer ownership token
 *     description: Transfer an owned token to another user (NFT-style transfer)
 *     tags: [Drops]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tokenId
 *         required: true
 *         schema:
 *           type: string
 *         description: Ownership token ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - toUserId
 *             properties:
 *               toUserId:
 *                 type: string
 *                 description: Recipient user ID (must exist and be validated)
 *               transferType:
 *                 type: string
 *                 enum: [transfer, gift]
 *                 description: Transfer type (sale transfers must use secondary marketplace)
 *               note:
 *                 type: string
 *                 description: Optional note/message
 *     responses:
 *       200:
 *         description: Token transferred successfully
 *       401:
 *         description: Authentication required
 */
router.post('/collection/:tokenId/transfer', DropController.transferToken);

/**
 * @swagger
 * /api/v1/drops/collection/{tokenId}/transfers:
 *   get:
 *     summary: Get transfer history (provenance)
 *     description: Get complete transfer history for a token (provenance tracking)
 *     tags: [Drops]
 *     parameters:
 *       - in: path
 *         name: tokenId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Transfer history retrieved
 */
router.get('/collection/:tokenId/transfers', DropController.getTransferHistory);

/**
 * @swagger
 * /api/v1/drops/collection/transfers:
 *   get:
 *     summary: Get user's transfer history
 *     description: Get all transfers sent/received by the authenticated user
 *     tags: [Drops]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *       - in: query
 *         name: direction
 *         schema:
 *           type: string
 *           enum: [sent, received, all]
 *     responses:
 *       200:
 *         description: Transfer history retrieved
 */
router.get('/collection/transfers', DropController.getUserTransferHistory);

// ============================================
// NFT-Style Features: Secondary Market
// ============================================

/**
 * @swagger
 * /api/v1/drops/collection/{tokenId}/list:
 *   post:
 *     summary: List token for sale
 *     description: List an owned token for sale on the secondary market (like OpenSea)
 *     tags: [Drops]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tokenId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - priceCredits
 *             properties:
 *               priceCredits:
 *                 type: number
 *     responses:
 *       200:
 *         description: Token listed for sale
 */
router.post('/collection/:tokenId/list', DropController.listForSale);

/**
 * @swagger
 * /api/v1/drops/listings:
 *   get:
 *     summary: Get active secondary market listings
 *     description: Browse tokens listed for sale on the secondary market
 *     tags: [Drops]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *       - in: query
 *         name: sellerId
 *         schema:
 *           type: string
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: integer
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Listings retrieved
 */
router.get('/listings', DropController.getActiveListings);

/**
 * @swagger
 * /api/v1/drops/listings/{listingId}/purchase:
 *   post:
 *     summary: Purchase a listed token
 *     description: Purchase a token from the secondary market
 *     tags: [Drops]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: listingId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Token purchased successfully
 */
router.post('/listings/:listingId/purchase', DropController.purchaseListing);

/**
 * @swagger
 * /api/v1/drops/listings/{listingId}:
 *   delete:
 *     summary: Cancel a listing
 *     description: Cancel an active listing for sale
 *     tags: [Drops]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: listingId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Listing cancelled
 */
router.delete('/listings/:listingId', DropController.cancelListing);

// ============================================
// NFT-Style Features: Activity Feed
// ============================================

/**
 * @swagger
 * /api/v1/drops/collection/{tokenId}/activity:
 *   get:
 *     summary: Get token activity feed
 *     description: Get activity feed for a specific token (mint, transfers, sales, etc.)
 *     tags: [Drops]
 *     parameters:
 *       - in: path
 *         name: tokenId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Activity feed retrieved
 */
router.get('/collection/:tokenId/activity', DropController.getTokenActivity);

/**
 * @swagger
 * /api/v1/drops/activity:
 *   get:
 *     summary: Get recent activity feed
 *     description: Get recent activity across all tokens (global feed) or user-specific activity
 *     tags: [Drops]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *       - in: query
 *         name: activityType
 *         schema:
 *           type: string
 *           enum: [mint, transfer, list, sale, cancel, offer]
 *     responses:
 *       200:
 *         description: Activity feed retrieved
 */
router.get('/activity', DropController.getRecentActivity);

// ============================================
// NFT-Style Features: Analytics & Rarity
// ============================================

/**
 * @swagger
 * /api/v1/drops/{listingId}/analytics:
 *   get:
 *     summary: Get collection analytics
 *     description: Get comprehensive analytics for a drop collection (floor price, volume, rarity distribution)
 *     tags: [Drops]
 *     parameters:
 *       - in: path
 *         name: listingId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Analytics retrieved
 */
router.get('/:listingId/analytics', DropController.getCollectionAnalytics);

/**
 * @swagger
 * /api/v1/drops/collection/{tokenId}/rarity:
 *   get:
 *     summary: Get token rarity score
 *     description: Calculate rarity score for a token based on trait frequency analysis
 *     tags: [Drops]
 *     parameters:
 *       - in: path
 *         name: tokenId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Rarity score retrieved
 */
router.get('/collection/:tokenId/rarity', DropController.getTokenRarity);

/**
 * @swagger
 * /api/v1/drops/{listingId}/rarity-rankings:
 *   get:
 *     summary: Get rarity rankings
 *     description: Get rarity rankings for all tokens in a collection
 *     tags: [Drops]
 *     parameters:
 *       - in: path
 *         name: listingId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Rarity rankings retrieved
 */
router.get('/:listingId/rarity-rankings', DropController.getRarityRankings);

/**
 * @swagger
 * /api/v1/drops/{listingId}/floor-price:
 *   get:
 *     summary: Get floor price
 *     description: Get the lowest listed price for tokens in a collection
 *     tags: [Drops]
 *     parameters:
 *       - in: path
 *         name: listingId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Floor price retrieved
 */
router.get('/:listingId/floor-price', DropController.getFloorPrice);

export default router;

