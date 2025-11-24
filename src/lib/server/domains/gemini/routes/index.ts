import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { GeminiController } from '../controllers/geminiController';
import { AvatarController } from '../controllers/avatarController';
import { NFTMetadataController } from '../controllers/nftMetadataController';
import { AttributionController } from '../controllers/attributionController';
import { AvatarMarketplaceController } from '../controllers/avatarMarketplaceController';
import { validate } from '../../../shared/middleware/validator';
import { geminiImageGenerationSchema } from '../validators';
import { validateRequestSize } from '../../../shared/middleware/requestSizeValidator';
import { RATE_LIMITS, REQUEST_LIMITS } from '../../../shared/constants';
import { requireAuthMiddlewareFriendly } from '../../../lib/auth/middleware';

const router = Router();

// Gemini Image Generation - with stricter rate limiting and size validation
const geminiRateLimiter = rateLimit({
  windowMs: RATE_LIMITS.GEMINI_WINDOW_MS,
  max: RATE_LIMITS.GEMINI_MAX,
  message: 'Too many image generation requests. Please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
});

/**
 * @swagger
 * /api/v1/gemini/generate-image:
 *   post:
 *     summary: Generate image using Gemini AI
 *     description: Generate an image using Google Gemini AI. Rate limited to 10 requests per 15 minutes. Maximum request size is 10MB.
 *     tags: [Gemini]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - baseImageBase64
 *               - prompt
 *             properties:
 *               baseImageBase64:
 *                 type: string
 *                 format: data-url
 *                 description: Base64 encoded image data URL (must start with data:image/)
 *                 example: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
 *               overlayImageBase64:
 *                 type: string
 *                 format: data-url
 *                 nullable: true
 *                 description: Optional overlay image as base64 data URL
 *                 example: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA..."
 *               prompt:
 *                 type: string
 *                 minLength: 10
 *                 maxLength: 5000
 *                 description: Image generation prompt (minimum 10 characters, cannot be only whitespace)
 *                 example: "Create a modern, minimalist design with blue and white colors"
 *     responses:
 *       200:
 *         description: Image generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ApiResponse'
 *             example:
 *               success: true
 *               data:
 *                 imageUrl: "https://example.com/generated-image.png"
 *                 prompt: "Create a modern design"
 *               message: "Image generated successfully"
 *               timestamp: "2024-01-01T00:00:00.000Z"
 *       400:
 *         description: Bad request - validation error or invalid image data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
*       413:
 *         description: Request entity too large - exceeds 10MB limit
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       429:
 *         description: Too many requests - rate limit exceeded (10 requests per 15 minutes)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error - Gemini API error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
  '/gemini/generate-image',
  geminiRateLimiter,
  validateRequestSize(REQUEST_LIMITS.GEMINI_REQUEST_SIZE),
  validate({ body: geminiImageGenerationSchema }),
  GeminiController.generateImage
);

/**
 * @swagger
 * /api/v1/gemini/generate-image-queue:
 *   post:
 *     summary: Queue a card design image generation job
 *     description: Queue an image generation job and return job ID. Client should poll for status.
 *     tags: [Gemini]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - baseImageBase64
 *               - prompt
 *             properties:
 *               baseImageBase64:
 *                 type: string
 *                 format: data-url
 *               overlayImageBase64:
 *                 type: string
 *                 format: data-url
 *                 nullable: true
 *               prompt:
 *                 type: string
 *     responses:
 *       202:
 *         description: Job queued successfully
 *       400:
 *         description: Bad request
 *       429:
 *         description: Rate limit exceeded
 */
router.post(
  '/gemini/generate-image-queue',
  geminiRateLimiter,
  validateRequestSize(REQUEST_LIMITS.GEMINI_REQUEST_SIZE),
  GeminiController.generateImageQueue
);

/**
 * @swagger
 * /api/v1/gemini/job/{jobId}/status:
 *   get:
 *     summary: Get card design job status
 *     description: Get the status and result of a queued image generation job
 *     tags: [Gemini]
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Job status retrieved
 *       404:
 *         description: Job not found
 */
router.get(
  '/gemini/job/:jobId/status',
  GeminiController.getJobStatus
);

/**
 * @swagger
 * /api/v1/gemini/generate-avatar:
 *   post:
 *     summary: Generate avatar using Gemini AI
 *     description: Generate an avatar with a specific style using Google Gemini AI. Rate limited to 10 requests per 15 minutes. Requires authentication.
 *     tags: [Gemini, Avatar]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - imageBase64
 *               - stylePrompt
 *             properties:
 *               imageBase64:
 *                 type: string
 *                 format: data-url
 *                 description: Base64 encoded image data URL
 *               stylePrompt:
 *                 type: string
 *                 description: Style description for avatar transformation
 *     responses:
 *       200:
 *         description: Avatar generated successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized - authentication required
 *       429:
 *         description: Rate limit exceeded
 */
router.post(
  '/gemini/generate-avatar',
  geminiRateLimiter,
  validateRequestSize(REQUEST_LIMITS.GEMINI_REQUEST_SIZE),
  requireAuthMiddlewareFriendly,
  AvatarController.generateAvatar
);

/**
 * @swagger
 * /api/v1/gemini/generate-avatar-batch:
 *   post:
 *     summary: Generate multiple avatars in batch
 *     description: Generate multiple avatars with different styles in one request. Rate limited to 10 requests per 15 minutes. Requires authentication.
 *     tags: [Gemini, Avatar]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - imageBase64
 *               - stylePrompts
 *             properties:
 *               imageBase64:
 *                 type: string
 *                 format: data-url
 *                 description: Base64 encoded image data URL
 *               stylePrompts:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Array of style descriptions (max 10)
 *     responses:
 *       200:
 *         description: Avatars generated successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized - authentication required
 *       429:
 *         description: Rate limit exceeded
 */
router.post(
  '/gemini/generate-avatar-batch',
  geminiRateLimiter,
  validateRequestSize(REQUEST_LIMITS.GEMINI_REQUEST_SIZE),
  requireAuthMiddlewareFriendly,
  AvatarController.generateAvatarBatch
);

/**
 * @swagger
 * /api/v1/gemini/generate-avatar-queue:
 *   post:
 *     summary: Queue an avatar generation job
 *     description: Queue an avatar generation job and return job ID. Client should poll for status.
 *     tags: [Gemini, Avatar]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - imageBase64
 *               - stylePrompt
 *             properties:
 *               imageBase64:
 *                 type: string
 *                 format: data-url
 *               stylePrompt:
 *                 type: string
 *     responses:
 *       202:
 *         description: Job queued successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       429:
 *         description: Rate limit exceeded
 */
router.post(
  '/gemini/generate-avatar-queue',
  geminiRateLimiter,
  validateRequestSize(REQUEST_LIMITS.GEMINI_REQUEST_SIZE),
  requireAuthMiddlewareFriendly,
  AvatarController.generateAvatarQueue
);

/**
 * @swagger
 * /api/v1/gemini/avatar-job/{jobId}/status:
 *   get:
 *     summary: Get avatar generation job status
 *     description: Get the status and result of a queued avatar generation job
 *     tags: [Gemini, Avatar]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Job status retrieved
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Job not found
 */
router.get(
  '/gemini/avatar-job/:jobId/status',
  requireAuthMiddlewareFriendly,
  AvatarController.getAvatarJobStatus
);

/**
 * @swagger
 * /api/v1/gemini/my-avatars:
 *   get:
 *     summary: Get user's avatar generation history
 *     description: Retrieve the authenticated user's avatar generation history with optional status filtering. Requires authentication.
 *     tags: [Gemini, Avatar]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, processing, completed, failed, all]
 *           default: all
 *         description: Filter avatars by status
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 100
 *         description: Maximum number of avatars to return
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of avatars to skip
 *     responses:
 *       200:
 *         description: User avatars retrieved successfully
 *       401:
 *         description: Unauthorized - authentication required
 *       400:
 *         description: Bad request - invalid status filter
 */
router.get(
  '/gemini/my-avatars',
  requireAuthMiddlewareFriendly,
  AvatarController.getMyAvatars
);

// ============================================
// NFT Metadata Endpoints (ERC-721/EIP-1155 Compatible)
// ============================================

/**
 * @swagger
 * /api/v1/gemini/metadata/{avatarId}:
 *   get:
 *     summary: Get ERC-721 metadata for an avatar (tokenURI endpoint)
 *     description: Returns NFT metadata in ERC-721 format, compatible with OpenSea, Rarible, Foundation, SuperRare, KnownOrigin, and Zora
 *     tags: [Gemini, NFT, Metadata]
 *     parameters:
 *       - in: path
 *         name: avatarId
 *         required: true
 *         schema:
 *           type: string
 *         description: Avatar ID (token ID)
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
 *         description: Avatar not found
 */
router.get(
  '/gemini/metadata/:avatarId',
  NFTMetadataController.getTokenMetadata
);

/**
 * @swagger
 * /api/v1/gemini/contract-metadata:
 *   get:
 *     summary: Get contract metadata (contractURI endpoint)
 *     description: Returns contract-level metadata in EIP-1155 format
 *     tags: [Gemini, NFT, Metadata]
 *     responses:
 *       200:
 *         description: Contract metadata
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 */
router.get(
  '/gemini/contract-metadata',
  NFTMetadataController.getContractMetadata
);

// ============================================
// Attribution Endpoints
// ============================================

/**
 * @swagger
 * /api/v1/gemini/avatars/{avatarId}/attribution:
 *   get:
 *     summary: Get comprehensive attribution information
 *     description: Returns attribution data including original creator, contributors, license, and provenance chain
 *     tags: [Gemini, Attribution]
 *     parameters:
 *       - in: path
 *         name: avatarId
 *         required: true
 *         schema:
 *           type: string
 *         description: Avatar ID
 *     responses:
 *       200:
 *         description: Attribution information retrieved
 *       404:
 *         description: Avatar not found
 */
router.get(
  '/gemini/avatars/:avatarId/attribution',
  AttributionController.getAttribution
);

/**
 * @swagger
 * /api/v1/gemini/avatars/{avatarId}/original-creator:
 *   get:
 *     summary: Get original creator information (simplified)
 *     description: Returns basic original creator information
 *     tags: [Gemini, Attribution]
 *     parameters:
 *       - in: path
 *         name: avatarId
 *         required: true
 *         schema:
 *           type: string
 *         description: Avatar ID
 *     responses:
 *       200:
 *         description: Original creator information retrieved
 *       404:
 *         description: Avatar not found
 */
router.get(
  '/gemini/avatars/:avatarId/original-creator',
  AttributionController.getOriginalCreator
);

/**
 * @swagger
 * /api/v1/gemini/avatars/{avatarId}/attribution:
 *   post:
 *     summary: Set attribution for an avatar
 *     description: Set creator attribution (requires ownership of the avatar)
 *     tags: [Gemini, Attribution]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: avatarId
 *         required: true
 *         schema:
 *           type: string
 *         description: Avatar ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - originalCreatorId
 *               - attributionType
 *             properties:
 *               originalCreatorId:
 *                 type: string
 *                 description: User ID of original creator
 *               originalAvatarId:
 *                 type: string
 *                 description: Avatar ID of original design (optional)
 *               attributionType:
 *                 type: string
 *                 enum: [original, derivative, remix, collaboration]
 *               contributors:
 *                 type: array
 *                 items:
 *                   type: object
 *               licenseIdentifier:
 *                 type: string
 *               copyrightNotice:
 *                 type: string
 *               sourceUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: Attribution set successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - not avatar owner
 *       404:
 *         description: Avatar not found
 */
router.post(
  '/gemini/avatars/:avatarId/attribution',
  requireAuthMiddlewareFriendly,
  AttributionController.setAttribution
);

/**
 * @swagger
 * /api/v1/gemini/avatars/{avatarId}/content-credentials:
 *   get:
 *     summary: Get C2PA Content Credentials
 *     description: Returns C2PA Content Credentials for verification
 *     tags: [Gemini, Attribution]
 *     parameters:
 *       - in: path
 *         name: avatarId
 *         required: true
 *         schema:
 *           type: string
 *         description: Avatar ID
 *     responses:
 *       200:
 *         description: Content credentials retrieved
 *       400:
 *         description: Invalid credentials
 *       404:
 *         description: Avatar not found
 */
router.get(
  '/gemini/avatars/:avatarId/content-credentials',
  AttributionController.getContentCredentials
);

/**
 * @swagger
 * /api/v1/gemini/token-uri/{avatarId}:
 *   get:
 *     summary: Get token URI (ERC-721 standard)
 *     description: Returns the token URI for an avatar, supporting HTTP, IPFS, and Arweave formats
 *     tags: [Gemini, NFT, Metadata]
 *     parameters:
 *       - in: path
 *         name: avatarId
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
 *         description: Avatar not found
 */
router.get(
  '/gemini/token-uri/:avatarId',
  NFTMetadataController.getTokenURI
);

/**
 * @swagger
 * /api/v1/gemini/contract-uri:
 *   get:
 *     summary: Get contract URI (EIP-1155 standard)
 *     description: Returns the contract URI, supporting HTTP, IPFS, and Arweave formats
 *     tags: [Gemini, NFT, Metadata]
 *     parameters:
 *       - in: query
 *         name: format
 *         schema:
 *           type: string
 *           enum: [http, ipfs, arweave]
 *           default: http
 *     responses:
 *       200:
 *         description: Contract URI generated successfully
 */
router.get(
  '/gemini/contract-uri',
  NFTMetadataController.getContractURI
);

/**
 * @swagger
 * /api/v1/gemini/royalty/{avatarId}:
 *   get:
 *     summary: Get royalty information (EIP-2981 standard)
 *     description: Returns royalty information for an avatar following EIP-2981 standard
 *     tags: [Gemini, NFT, Metadata]
 *     parameters:
 *       - in: path
 *         name: avatarId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Royalty information retrieved successfully
 *       404:
 *         description: Avatar not found
 */
router.get(
  '/gemini/royalty/:avatarId',
  NFTMetadataController.getRoyaltyInfo
);

/**
 * @swagger
 * /api/v1/gemini/metadata/{avatarId}/convert:
 *   post:
 *     summary: Convert metadata to different marketplace format
 *     description: Converts ERC-721 metadata to marketplace-specific format
 *     tags: [Gemini, NFT, Metadata]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: avatarId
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
 *         description: Avatar not found
 */
router.post(
  '/gemini/metadata/:avatarId/convert',
  requireAuthMiddlewareFriendly,
  NFTMetadataController.convertMetadataFormat
);

/**
 * @swagger
 * /api/v1/gemini/metadata/{avatarId}/verify:
 *   get:
 *     summary: Verify avatar ownership
 *     description: Verifies that the authenticated user owns the specified avatar
 *     tags: [Gemini, NFT, Metadata]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: avatarId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Ownership verification result
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Avatar not found
 */
router.get(
  '/gemini/metadata/:avatarId/verify',
  requireAuthMiddlewareFriendly,
  NFTMetadataController.verifyOwnership
);

// ============================================
// Avatar Marketplace Endpoints
// ============================================

/**
 * @swagger
 * /api/v1/gemini/avatars/marketplace:
 *   get:
 *     summary: Get avatar marketplace listings
 *     description: Retrieve avatar listings with optional filters for search, price, seller, etc.
 *     tags: [Gemini, Avatar Marketplace]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, paused, sold, cancelled, all]
 *           default: active
 *         description: Filter by listing status
 *       - in: query
 *         name: sellerId
 *         schema:
 *           type: string
 *         description: Filter by seller user ID
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: integer
 *         description: Minimum price in credits
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: integer
 *         description: Maximum price in credits
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search in title, description, and style prompt
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [price, created, sales]
 *           default: created
 *         description: Sort field
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *           maximum: 100
 *         description: Maximum number of listings to return
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of listings to skip
 *     responses:
 *       200:
 *         description: Avatar listings retrieved successfully
 *       400:
 *         description: Bad request
 */
router.get(
  '/gemini/avatars/marketplace',
  AvatarMarketplaceController.getListings
);

/**
 * @swagger
 * /api/v1/gemini/avatars/{avatarId}/list:
 *   post:
 *     summary: Create a listing for an avatar
 *     description: List an avatar for sale on the marketplace. Requires ownership of the avatar.
 *     tags: [Gemini, Avatar Marketplace]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: avatarId
 *         required: true
 *         schema:
 *           type: string
 *         description: Avatar ID to list
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - priceCredits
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
 *               sellerHandle:
 *                 type: string
 *                 maxLength: 255
 *     responses:
 *       201:
 *         description: Avatar listed successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Avatar not found
 */
router.post(
  '/gemini/avatars/:avatarId/list',
  requireAuthMiddlewareFriendly,
  AvatarMarketplaceController.createListing
);

/**
 * @swagger
 * /api/v1/gemini/avatars/listings/{listingId}/purchase:
 *   post:
 *     summary: Purchase an avatar listing
 *     description: Purchase an avatar from the marketplace using credits. Requires authentication and sufficient credits.
 *     tags: [Gemini, Avatar Marketplace]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: listingId
 *         required: true
 *         schema:
 *           type: string
 *         description: Listing ID to purchase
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
 *     responses:
 *       200:
 *         description: Avatar purchased successfully
 *       400:
 *         description: Bad request - insufficient credits or listing not available
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Listing not found
 */
router.post(
  '/gemini/avatars/listings/:listingId/purchase',
  requireAuthMiddlewareFriendly,
  AvatarMarketplaceController.purchaseListing
);

/**
 * @swagger
 * /api/v1/gemini/avatars/creators/{userId}/stats:
 *   get:
 *     summary: Get creator statistics
 *     description: Get marketplace statistics for a specific creator
 *     tags: [Gemini, Avatar Marketplace]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID of the creator
 *     responses:
 *       200:
 *         description: Creator statistics retrieved successfully
 *       404:
 *         description: Creator not found
 */
router.get(
  '/gemini/avatars/creators/:userId/stats',
  AvatarMarketplaceController.getCreatorStats
);

/**
 * @swagger
 * /api/v1/gemini/avatars/creators/top:
 *   get:
 *     summary: Get top creators
 *     description: Get top creators ranked by revenue and sales
 *     tags: [Gemini, Avatar Marketplace]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 50
 *         description: Maximum number of creators to return
 *     responses:
 *       200:
 *         description: Top creators retrieved successfully
 */
router.get(
  '/gemini/avatars/creators/top',
  AvatarMarketplaceController.getTopCreators
);

/**
 * @swagger
 * /api/v1/gemini/avatars/marketplace/stats:
 *   get:
 *     summary: Get market statistics
 *     description: Get comprehensive market statistics including volume, sales, prices
 *     tags: [Gemini, Avatar Marketplace]
 *     responses:
 *       200:
 *         description: Market statistics retrieved successfully
 */
router.get(
  '/gemini/avatars/marketplace/stats',
  AvatarMarketplaceController.getMarketStats
);

/**
 * @swagger
 * /api/v1/gemini/avatars/marketplace/insights:
 *   get:
 *     summary: Get market insights
 *     description: Get comprehensive market insights including trending, top movers, price history
 *     tags: [Gemini, Avatar Marketplace]
 *     responses:
 *       200:
 *         description: Market insights retrieved successfully
 */
router.get(
  '/gemini/avatars/marketplace/insights',
  AvatarMarketplaceController.getMarketInsights
);

/**
 * @swagger
 * /api/v1/gemini/avatars/marketplace/trending:
 *   get:
 *     summary: Get trending avatars
 *     description: Get trending avatars based on sales velocity and activity
 *     tags: [Gemini, Avatar Marketplace]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *           maximum: 50
 *     responses:
 *       200:
 *         description: Trending avatars retrieved successfully
 */
router.get(
  '/gemini/avatars/marketplace/trending',
  AvatarMarketplaceController.getTrending
);

/**
 * @swagger
 * /api/v1/gemini/avatars/marketplace/price-history:
 *   get:
 *     summary: Get price history
 *     description: Get historical price data for market analysis
 *     tags: [Gemini, Avatar Marketplace]
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: integer
 *           default: 30
 *           maximum: 365
 *     responses:
 *       200:
 *         description: Price history retrieved successfully
 */
router.get(
  '/gemini/avatars/marketplace/price-history',
  AvatarMarketplaceController.getPriceHistory
);

/**
 * @swagger
 * /api/v1/gemini/avatars/marketplace/floor-price:
 *   get:
 *     summary: Get floor price
 *     description: Get the lowest active listing price with optional filters
 *     tags: [Gemini, Avatar Marketplace]
 *     parameters:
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
 *       - in: query
 *         name: attributionType
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Floor price retrieved successfully
 */
router.get(
  '/gemini/avatars/marketplace/floor-price',
  AvatarMarketplaceController.getFloorPrice
);

export default router;
