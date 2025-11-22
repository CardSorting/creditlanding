/**
 * NFT Metadata Controller
 * Handles HTTP requests for NFT metadata generation and marketplace compatibility
 */

import { Request, Response } from 'express';
import { NFTMetadataService, MarketplaceFormat } from '../services/nftMetadataService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { BadRequestError, NotFoundError, UnauthorizedError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

/**
 * NFT Metadata Controller
 */
export class NFTMetadataController {
  /**
   * GET /api/v1/gemini/metadata/:avatarId
   * Get ERC-721 metadata for an avatar (tokenURI endpoint)
   */
  static getTokenMetadata = asyncHandler(async (req: Request, res: Response) => {
    const { avatarId } = req.params;
    const marketplace = (req.query.marketplace as MarketplaceFormat) || 'opensea';
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    // Validate marketplace
    const validMarketplaces: MarketplaceFormat[] = ['opensea', 'rarible', 'foundation', 'superrare', 'knownorigin', 'zora'];
    if (!validMarketplaces.includes(marketplace)) {
      throw new BadRequestError(`Invalid marketplace. Must be one of: ${validMarketplaces.join(', ')}`);
    }

    logger.debug('Fetching NFT metadata', {
      avatarId,
      marketplace,
    });

    const metadata = await NFTMetadataService.generateERC721Metadata(avatarId, marketplace, baseUrl);

    // Set proper content type for JSON
    res.setHeader('Content-Type', 'application/json');
    
    // Return raw JSON (ERC-721 standard)
    res.json(metadata);
  });

  /**
   * GET /api/v1/gemini/contract-metadata
   * Get contract metadata (contractURI endpoint)
   */
  static getContractMetadata = asyncHandler(async (req: Request, res: Response) => {
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    logger.debug('Fetching contract metadata');

    const metadata = await NFTMetadataService.generateContractMetadata(baseUrl);

    // Set proper content type for JSON
    res.setHeader('Content-Type', 'application/json');
    
    // Return raw JSON (EIP-1155 standard)
    res.json(metadata);
  });

  /**
   * GET /api/v1/gemini/token-uri/:avatarId
   * Get token URI (ERC-721 standard)
   */
  static getTokenURI = asyncHandler(async (req: Request, res: Response) => {
    const { avatarId } = req.params;
    const format = (req.query.format as 'http' | 'ipfs' | 'arweave') || 'http';
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    // Verify avatar exists
    const metadata = await NFTMetadataService.generateERC721Metadata(avatarId, 'opensea', baseUrl);
    if (!metadata) {
      throw new NotFoundError(`Avatar with ID ${avatarId} not found`);
    }

    const tokenURI = NFTMetadataService.generateTokenURI(baseUrl, avatarId, format);

    ApiResponseHelper.success(
      res,
      {
        tokenURI,
        format,
        avatarId,
      },
      'Token URI generated successfully'
    );
  });

  /**
   * GET /api/v1/gemini/contract-uri
   * Get contract URI (EIP-1155 standard)
   */
  static getContractURI = asyncHandler(async (req: Request, res: Response) => {
    const format = (req.query.format as 'http' | 'ipfs' | 'arweave') || 'http';
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    const contractURI = NFTMetadataService.generateContractURI(baseUrl, format);

    ApiResponseHelper.success(
      res,
      {
        contractURI,
        format,
      },
      'Contract URI generated successfully'
    );
  });

  /**
   * GET /api/v1/gemini/royalty/:avatarId
   * Get royalty information (EIP-2981 standard)
   */
  static getRoyaltyInfo = asyncHandler(async (req: Request, res: Response) => {
    const { avatarId } = req.params;

    logger.debug('Fetching royalty information', { avatarId });

    const royaltyInfo = await NFTMetadataService.getRoyaltyInfo(avatarId);

    if (!royaltyInfo) {
      throw new NotFoundError(`Avatar with ID ${avatarId} not found`);
    }

    ApiResponseHelper.success(
      res,
      {
        recipient: royaltyInfo.recipient,
        percentage: royaltyInfo.percentage,
        basisPoints: royaltyInfo.percentage, // EIP-2981 uses basis points
      },
      'Royalty information retrieved successfully'
    );
  });

  /**
   * POST /api/v1/gemini/metadata/:avatarId/convert
   * Convert metadata to different marketplace format
   */
  static convertMetadataFormat = asyncHandler(async (req: Request, res: Response) => {
    const { avatarId } = req.params;
    const { marketplace } = req.body;
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    // Validate marketplace
    const validMarketplaces: MarketplaceFormat[] = ['opensea', 'rarible', 'foundation', 'superrare', 'knownorigin', 'zora'];
    if (!marketplace || !validMarketplaces.includes(marketplace)) {
      throw new BadRequestError(`Invalid marketplace. Must be one of: ${validMarketplaces.join(', ')}`);
    }

    logger.debug('Converting metadata format', {
      avatarId,
      marketplace,
    });

    const metadata = await NFTMetadataService.generateERC721Metadata(avatarId, marketplace, baseUrl);

    ApiResponseHelper.success(
      res,
      {
        metadata,
        marketplace,
        avatarId,
      },
      `Metadata converted to ${marketplace} format successfully`
    );
  });

  /**
   * GET /api/v1/gemini/metadata/:avatarId/verify
   * Verify avatar ownership and provenance
   */
  static verifyOwnership = asyncHandler(async (req: Request, res: Response) => {
    const { avatarId } = req.params;

    if (!req.user) {
      throw new UnauthorizedError('User authentication required');
    }
    const userId = req.user.userId || req.user.id;

    if (!userId) {
      throw new UnauthorizedError('User ID not found in authentication token');
    }

    logger.debug('Verifying avatar ownership', {
      avatarId,
      userId,
    });

    const isOwner = await NFTMetadataService.verifyOwnership(avatarId, userId);

    ApiResponseHelper.success(
      res,
      {
        avatarId,
        userId,
        isOwner,
        verified: isOwner,
      },
      isOwner ? 'Ownership verified' : 'Ownership verification failed'
    );
  });
}

