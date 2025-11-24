/**
 * Drop Routes
 * All drop-related API endpoints
 * 
 * SEPARATED FROM MARKETPLACE - Drops are a distinct NFT-style system
 * Routes are under /api/v1/drops (not /api/v1/marketplace/drops)
 */

import { Router } from 'express';
import { DropController } from '../controllers/dropController';
import { DropNFTMetadataController } from '../controllers/dropNFTMetadataController';
import {
  dropQueryLimiter,
  rarityCalculationLimiter,
  traitGenerationLimiter,
  collectionQueryLimiter,
} from '../middleware/rateLimiter';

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
router.get('/upcoming', dropQueryLimiter, DropController.getUpcomingDrops);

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
router.get('/live', dropQueryLimiter, DropController.getLiveDrops);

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
router.get('/collection', collectionQueryLimiter, DropController.getMyCollection);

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
// NFT-Style Features: Transfer History & Activity
// ============================================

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
router.get('/collection/:tokenId/rarity', rarityCalculationLimiter, DropController.getTokenRarity);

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

// ============================================
// NFT Metadata Endpoints (ERC-721/EIP-1155 Compatible)
// ============================================

/**
 * @swagger
 * /api/v1/drops/metadata/{tokenId}:
 *   get:
 *     summary: Get ERC-721 metadata for a drop token (tokenURI endpoint)
 *     description: Returns NFT metadata in ERC-721 format, compatible with OpenSea, Rarible, Foundation, SuperRare, KnownOrigin, and Zora
 *     tags: [Drops, NFT, Metadata]
 *     parameters:
 *       - in: path
 *         name: tokenId
 *         required: true
 *         schema:
 *           type: string
 *         description: Drop token ID
 *       - in: query
 *         name: marketplace
 *         schema:
 *           type: string
 *           enum: [opensea, rarible, foundation, superrare, knownorigin, zora]
 *           default: opensea
 *         description: Target marketplace format
 *     responses:
 *       200:
 *         description: ERC-721 metadata
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *       404:
 *         description: Token not found
 */
router.get('/metadata/:tokenId', DropNFTMetadataController.getTokenMetadata);

/**
 * @swagger
 * /api/v1/drops/contract-metadata/{listingId}:
 *   get:
 *     summary: Get contract metadata (contractURI endpoint)
 *     description: Returns contract-level metadata in EIP-1155 format for a drop collection
 *     tags: [Drops, NFT, Metadata]
 *     parameters:
 *       - in: path
 *         name: listingId
 *         required: true
 *         schema:
 *           type: string
 *         description: Drop listing ID
 *     responses:
 *       200:
 *         description: Contract metadata
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *       404:
 *         description: Listing not found
 */
router.get('/contract-metadata/:listingId', DropNFTMetadataController.getContractMetadata);

/**
 * @swagger
 * /api/v1/drops/token-uri/{tokenId}:
 *   get:
 *     summary: Get token URI (ERC-721 standard)
 *     description: Returns the token URI for a drop token, supporting HTTP, IPFS, and Arweave formats
 *     tags: [Drops, NFT, Metadata]
 *     parameters:
 *       - in: path
 *         name: tokenId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: format
 *         schema:
 *           type: string
 *           enum: [http, ipfs, arweave]
 *           default: http
 *     responses:
 *       200:
 *         description: Token URI generated successfully
 *       404:
 *         description: Token not found
 */
router.get('/token-uri/:tokenId', DropNFTMetadataController.getTokenURI);

/**
 * @swagger
 * /api/v1/drops/contract-uri/{listingId}:
 *   get:
 *     summary: Get contract URI (EIP-1155 standard)
 *     description: Returns the contract URI for a drop collection, supporting HTTP, IPFS, and Arweave formats
 *     tags: [Drops, NFT, Metadata]
 *     parameters:
 *       - in: path
 *         name: listingId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: format
 *         schema:
 *           type: string
 *           enum: [http, ipfs, arweave]
 *           default: http
 *     responses:
 *       200:
 *         description: Contract URI generated successfully
 *       404:
 *         description: Listing not found
 */
router.get('/contract-uri/:listingId', DropNFTMetadataController.getContractURI);

/**
 * @swagger
 * /api/v1/drops/royalty/{tokenId}:
 *   get:
 *     summary: Get royalty information (EIP-2981 standard)
 *     description: Returns royalty information for a drop token following EIP-2981 standard
 *     tags: [Drops, NFT, Metadata]
 *     parameters:
 *       - in: path
 *         name: tokenId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Royalty information retrieved successfully
 *       404:
 *         description: Token not found
 */
router.get('/royalty/:tokenId', DropNFTMetadataController.getRoyaltyInfo);

/**
 * @swagger
 * /api/v1/drops/metadata/{tokenId}/convert:
 *   post:
 *     summary: Convert metadata to different marketplace format
 *     description: Converts ERC-721 metadata to marketplace-specific format
 *     tags: [Drops, NFT, Metadata]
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
 *               - marketplace
 *             properties:
 *               marketplace:
 *                 type: string
 *                 enum: [opensea, rarible, foundation, superrare, knownorigin, zora]
 *     responses:
 *       200:
 *         description: Metadata converted successfully
 *       400:
 *         description: Invalid marketplace
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Token not found
 */
router.post('/metadata/:tokenId/convert', DropNFTMetadataController.convertMetadataFormat);

/**
 * @swagger
 * /api/v1/drops/metadata/{tokenId}/verify:
 *   get:
 *     summary: Verify drop token ownership
 *     description: Verifies that the authenticated user owns the specified drop token
 *     tags: [Drops, NFT, Metadata]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: tokenId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Ownership verification result
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Token not found
 */
router.get('/metadata/:tokenId/verify', DropNFTMetadataController.verifyOwnership);

// ============================================
// Trait Generation Endpoints
// ============================================

/**
 * @swagger
 * /api/v1/drops/{listingId}/generate-traits:
 *   post:
 *     summary: Generate traits for a drop collection
 *     description: Queue trait generation for a drop. This will generate unique trait combinations and create avatars using Nano Banana Pro.
 *     tags: [Drops, Trait Generation]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: listingId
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
 *               - styleId
 *               - stockLimit
 *             properties:
 *               styleId:
 *                 type: string
 *                 enum: [cyberpunk, watercolor, pixel-art, anime, oil-painting, 3d-render, pencil-sketch, pop-art]
 *               stockLimit:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 10000
 *               rarityDistribution:
 *                 type: object
 *                 properties:
 *                   common:
 *                     type: number
 *                   uncommon:
 *                     type: number
 *                   rare:
 *                     type: number
 *                   epic:
 *                     type: number
 *                   legendary:
 *                     type: number
 *     responses:
 *       202:
 *         description: Trait generation queued
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Listing not found
 */
router.post('/:listingId/generate-traits', traitGenerationLimiter, DropController.generateTraits);

/**
 * @swagger
 * /api/v1/drops/{listingId}/generation-status:
 *   get:
 *     summary: Get trait generation status
 *     description: Get the current status and progress of trait generation for a drop
 *     tags: [Drops, Trait Generation]
 *     parameters:
 *       - in: path
 *         name: listingId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Generation status retrieved
 *       404:
 *         description: Listing not found
 */
router.get('/:listingId/generation-status', DropController.getGenerationStatus);

/**
 * @swagger
 * /api/v1/drops/{listingId}/curate:
 *   post:
 *     summary: Curate a drop collection
 *     description: Run automated curation on a drop collection to validate uniqueness, rarity distribution, and quality
 *     tags: [Drops, Curation]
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
 *         description: Curation completed
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Listing not found
 */
router.post('/:listingId/curate', DropController.curateDrop);

/**
 * @swagger
 * /api/v1/drops/{listingId}/curation-report:
 *   get:
 *     summary: Get curation report
 *     description: Get the curation report for a drop collection
 *     tags: [Drops, Curation]
 *     parameters:
 *       - in: path
 *         name: listingId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Curation report retrieved
 *       404:
 *         description: Listing not found
 */
router.get('/:listingId/curation-report', DropController.getCurationReport);

/**
 * @swagger
 * /api/v1/drops/{listingId}/approve:
 *   post:
 *     summary: Approve drop for going live
 *     description: Approve a curated drop collection to go live
 *     tags: [Drops, Curation]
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
 *         description: Drop approved
 *       400:
 *         description: Drop does not meet curation criteria
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Listing not found
 */
router.post('/:listingId/approve', DropController.approveDrop);

export default router;

