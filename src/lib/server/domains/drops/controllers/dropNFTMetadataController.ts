/**
 * Drop NFT Metadata Controller
 * Handles HTTP requests for NFT metadata generation and marketplace compatibility
 */

import { Request, Response } from 'express';
import { DropNFTMetadataService, MarketplaceFormat } from '../services/dropNFTMetadataService';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { BadRequestError, NotFoundError, UnauthorizedError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';

/**
 * Drop NFT Metadata Controller
 */
export class DropNFTMetadataController {
  /**
   * GET /api/v1/drops/metadata/:tokenId
   * Get ERC-721 metadata for a drop token (tokenURI endpoint)
   */
  static getTokenMetadata = asyncHandler(async (req: Request, res: Response) => {
    const { tokenId } = req.params;
    const marketplace = (req.query.marketplace as MarketplaceFormat) || 'opensea';
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    // Validate marketplace
    const validMarketplaces: MarketplaceFormat[] = ['opensea', 'rarible', 'foundation', 'superrare', 'knownorigin', 'zora'];
    if (!validMarketplaces.includes(marketplace)) {
      throw new BadRequestError(`Invalid marketplace. Must be one of: ${validMarketplaces.join(', ')}`);
    }

    logger.debug('Fetching drop NFT metadata', {
      tokenId,
      marketplace,
    });

    const metadata = await DropNFTMetadataService.generateERC721Metadata(tokenId, marketplace, baseUrl);

    // Set proper content type for JSON
    res.setHeader('Content-Type', 'application/json');
    
    // Return raw JSON (ERC-721 standard)
    res.json(metadata);
  });

  /**
   * GET /api/v1/drops/contract-metadata/:listingId
   * Get contract metadata (contractURI endpoint)
   */
  static getContractMetadata = asyncHandler(async (req: Request, res: Response) => {
    const { listingId } = req.params;
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    logger.debug('Fetching drop contract metadata', { listingId });

    const metadata = await DropNFTMetadataService.generateContractMetadata(listingId, baseUrl);

    // Set proper content type for JSON
    res.setHeader('Content-Type', 'application/json');
    
    // Return raw JSON (EIP-1155 standard)
    res.json(metadata);
  });

  /**
   * GET /api/v1/drops/token-uri/:tokenId
   * Get token URI (ERC-721 standard)
   */
  static getTokenURI = asyncHandler(async (req: Request, res: Response) => {
    const { tokenId } = req.params;
    const format = (req.query.format as 'http' | 'ipfs' | 'arweave') || 'http';
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    // Verify token exists
    const metadata = await DropNFTMetadataService.generateERC721Metadata(tokenId, 'opensea', baseUrl);
    if (!metadata) {
      throw new NotFoundError(`Drop token with ID ${tokenId} not found`);
    }

    const tokenURI = DropNFTMetadataService.generateTokenURI(baseUrl, tokenId, format);

    ApiResponseHelper.success(
      res,
      {
        tokenURI,
        format,
        tokenId,
      },
      'Token URI generated successfully'
    );
  });

  /**
   * GET /api/v1/drops/contract-uri/:listingId
   * Get contract URI (EIP-1155 standard)
   */
  static getContractURI = asyncHandler(async (req: Request, res: Response) => {
    const { listingId } = req.params;
    const format = (req.query.format as 'http' | 'ipfs' | 'arweave') || 'http';
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    const contractURI = DropNFTMetadataService.generateContractURI(baseUrl, listingId, format);

    ApiResponseHelper.success(
      res,
      {
        contractURI,
        format,
        listingId,
      },
      'Contract URI generated successfully'
    );
  });

  /**
   * GET /api/v1/drops/royalty/:tokenId
   * Get royalty information (EIP-2981 standard)
   */
  static getRoyaltyInfo = asyncHandler(async (req: Request, res: Response) => {
    const { tokenId } = req.params;

    logger.debug('Fetching drop royalty information', { tokenId });

    const royaltyInfo = await DropNFTMetadataService.getRoyaltyInfo(tokenId);

    if (!royaltyInfo) {
      throw new NotFoundError(`Drop token with ID ${tokenId} not found`);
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
   * POST /api/v1/drops/metadata/:tokenId/convert
   * Convert metadata to different marketplace format
   */
  static convertMetadataFormat = asyncHandler(async (req: Request, res: Response) => {
    const { tokenId } = req.params;
    const { marketplace } = req.body;
    const baseUrl = `${req.protocol}://${req.get('host')}`;

    // Validate marketplace
    const validMarketplaces: MarketplaceFormat[] = ['opensea', 'rarible', 'foundation', 'superrare', 'knownorigin', 'zora'];
    if (!marketplace || !validMarketplaces.includes(marketplace)) {
      throw new BadRequestError(`Invalid marketplace. Must be one of: ${validMarketplaces.join(', ')}`);
    }

    logger.debug('Converting drop metadata format', {
      tokenId,
      marketplace,
    });

    const metadata = await DropNFTMetadataService.generateERC721Metadata(tokenId, marketplace, baseUrl);

    ApiResponseHelper.success(
      res,
      {
        metadata,
        marketplace,
        tokenId,
      },
      `Metadata converted to ${marketplace} format successfully`
    );
  });

  /**
   * GET /api/v1/drops/metadata/:tokenId/verify
   * Verify drop token ownership
   */
  static verifyOwnership = asyncHandler(async (req: Request, res: Response) => {
    const { tokenId } = req.params;

    if (!req.user) {
      throw new UnauthorizedError('User authentication required');
    }
    const userId = req.user.userId || req.user.id;

    if (!userId) {
      throw new UnauthorizedError('User ID not found in authentication token');
    }

    logger.debug('Verifying drop token ownership', {
      tokenId,
      userId,
    });

    const isOwner = await DropNFTMetadataService.verifyOwnership(tokenId, userId);

    ApiResponseHelper.success(
      res,
      {
        tokenId,
        userId,
        isOwner,
        verified: isOwner,
      },
      isOwner ? 'Ownership verified' : 'Ownership verification failed'
    );
  });
}

