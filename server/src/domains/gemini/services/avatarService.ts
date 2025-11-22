import { GeminiService } from './geminiService';
import logger from '../../../shared/utils/logger';
import { BadRequestError, InternalServerError } from '../../../shared/errors';
import { BackblazeService } from '../../../infrastructure/storage/backblazeService';
import { prisma } from '../../../infrastructure/database/prisma';
import { NFTMetadataService } from './nftMetadataService';

/**
 * Avatar generation service
 * Handles the specific logic for generating avatars using Gemini AI
 * Stores input/output images in Backblaze and saves requests to database
 */
export class AvatarService {
  /**
   * Generate an avatar based on an input image and a specific style
   * 
   * @param imageBase64 - Base64 encoded image data URL
   * @param stylePrompt - Style description for the avatar transformation
   * @param userId - User ID making the request (required, for database association)
   * @returns Promise resolving to the generated avatar image URL (Backblaze CDN URL)
   */
  static async generateAvatar(
    imageBase64: string,
    stylePrompt: string,
    userId: string
  ): Promise<string> {
    const startTime = Date.now();
    let requestId: string | undefined;
    let inputImageUrl: string | undefined;
    let inputImageFileId: string | undefined;
    
    try {
      // Validate inputs
      if (!imageBase64 || typeof imageBase64 !== 'string') {
        throw new BadRequestError('Image is required and must be a string');
      }

      if (!stylePrompt || typeof stylePrompt !== 'string') {
        throw new BadRequestError('Style prompt is required and must be a string');
      }

      // Upload input image to Backblaze
      logger.info('Uploading input image to Backblaze', {
        userId,
        stylePromptLength: stylePrompt.length,
      });

      const inputUpload = await BackblazeService.uploadImageFromDataUrl(imageBase64, {
        userId,
        avatarForgeType: 'input',
      });
      inputImageUrl = inputUpload.url;
      inputImageFileId = inputUpload.fileId;

      // Create request record in database
      try {
        const request = await prisma.avatarForgeRequest.create({
          data: {
            userId,
            stylePrompt,
            inputImageUrl,
            inputImageFileId,
            outputImageUrl: null, // Will be updated after generation
            status: 'processing',
          },
        });
        requestId = request.id;
        logger.info('Avatar forge request created', { requestId, userId });
      } catch (dbError: any) {
        logger.warn('Failed to create avatar forge request record', {
          error: dbError.message,
          userId,
        });
        // Continue with generation even if DB save fails
      }

      // Construct the comprehensive avatar generation prompt
      const avatarPrompt = `Generate a high-quality profile picture/avatar based on this input image. 
Transform the subject into the following style: ${stylePrompt}. 
Keep the main facial features recognizable but heavily apply the artistic style. 
Ensure the composition is centered and suitable for a social media profile picture.
The output should be a professional, high-resolution avatar that maintains the person's identity while fully embracing the artistic style.`;

      logger.info('Generating avatar with style', {
        requestId,
        stylePromptLength: stylePrompt.length,
        hasImage: Boolean(imageBase64),
      });

      // Use the existing Gemini service to generate the image
      const generatedImageDataUrl = await GeminiService.generateEditedImage({
        baseImageBase64: imageBase64,
        overlayImageBase64: null, // Avatars don't use overlay images
        prompt: avatarPrompt,
      });

      // Upload generated image to Backblaze
      logger.info('Uploading generated avatar to Backblaze', { requestId });
      const outputUpload = await BackblazeService.uploadImageFromDataUrl(generatedImageDataUrl, {
        userId,
        avatarForgeType: 'output',
      });
      const outputImageUrl = outputUpload.url;
      const outputImageFileId = outputUpload.fileId;

      const duration = Date.now() - startTime;

      // Update request record with output
      if (requestId) {
        try {
          await prisma.avatarForgeRequest.update({
            where: { id: requestId },
            data: {
              outputImageUrl,
              outputImageFileId,
              status: 'completed',
              processingTimeMs: duration,
            },
          });
          logger.info('Avatar forge request updated', { requestId });

          // Generate NFT metadata automatically for completed avatar
          // This ensures every avatar has NFT-style metadata available
          try {
            await this.generateAndStoreNFTMetadata(requestId, outputImageUrl);
          } catch (metadataError: any) {
            // Don't fail avatar generation if metadata generation fails
            // Metadata can be generated on-demand later if needed
            logger.warn('Failed to generate NFT metadata for avatar (non-critical)', {
              requestId,
              error: metadataError.message,
            });
          }

          // Generate Content Credentials (C2PA) for attribution
          try {
            const credential = await ContentCredentialsService.generateContentCredentials(
              requestId,
              userId,
              {
                inputImageUrl,
                stylePrompt,
                outputImageUrl,
                createdAt: new Date(),
              }
            );
            await ContentCredentialsService.storeContentCredentials(requestId, credential);
          } catch (credentialError: any) {
            logger.warn('Failed to generate content credentials (non-critical)', {
              requestId,
              error: credentialError.message,
            });
          }

          // Auto-detect attribution if same input image used before
          try {
            await AttributionService.autoDetectAttribution(requestId, userId, inputImageUrl);
          } catch (attributionError: any) {
            logger.warn('Failed to auto-detect attribution (non-critical)', {
              requestId,
              error: attributionError.message,
            });
          }
        } catch (dbError: any) {
          logger.warn('Failed to update avatar forge request', {
            error: dbError.message,
            requestId,
          });
        }
      }
      
      logger.info('Avatar generated successfully', {
        requestId,
        duration: `${duration}ms`,
        style: stylePrompt.substring(0, 50),
        outputImageUrl,
      });

      return outputImageUrl;
    } catch (error: any) {
      const duration = Date.now() - startTime;
      
      // Update request record with error (if created)
      if (requestId) {
        try {
          await prisma.avatarForgeRequest.update({
            where: { id: requestId },
            data: {
              status: 'failed',
              errorMessage: error.message || 'Unknown error',
              processingTimeMs: duration,
            },
          });
        } catch (dbError: any) {
          logger.warn('Failed to update avatar forge request with error', {
            error: dbError.message,
            requestId,
          });
        }
      }

      // Clean up uploaded input image if generation failed
      if (inputImageFileId && inputImageUrl) {
        try {
          const fileName = BackblazeService.extractFileNameFromUrl(inputImageUrl);
          await BackblazeService.deleteFileVersion(inputImageFileId, fileName || undefined);
          logger.info('Cleaned up input image after failed generation', { inputImageFileId });
        } catch (cleanupError: any) {
          logger.warn('Failed to cleanup input image', {
            error: cleanupError.message,
            inputImageFileId,
          });
        }
      }
      
      logger.error('Avatar generation failed', {
        requestId,
        error: error.message,
        duration: `${duration}ms`,
        style: stylePrompt?.substring(0, 50),
      });

      throw error;
    }
  }

  /**
   * Generate and store NFT metadata for a completed avatar
   * Called automatically when avatar generation completes
   * This ensures every avatar output has NFT-style metadata available
   */
  private static async generateAndStoreNFTMetadata(
    avatarId: string,
    imageUrl: string
  ): Promise<void> {
    try {
      // Get base URL for metadata generation
      const baseUrl = process.env.API_BASE_URL || 
                     process.env.FRONTEND_URL || 
                     'https://yourplatform.com';

      // Generate ERC-721 metadata (OpenSea format by default)
      // This validates that metadata can be generated and ensures it's available
      const metadata = await NFTMetadataService.generateERC721Metadata(
        avatarId,
        'opensea',
        baseUrl
      );

      logger.info('NFT metadata generated for avatar', {
        avatarId,
        metadataName: metadata.name,
        hasImage: !!metadata.image,
        attributeCount: metadata.attributes?.length || 0,
        hasProperties: !!metadata.properties,
      });

      // Note: Metadata is generated on-demand via API endpoints
      // This call ensures metadata generation works and logs success
      // Future enhancement: Could cache/store metadata JSON in database for faster access
    } catch (error: any) {
      logger.error('Failed to generate NFT metadata', {
        avatarId,
        error: error.message,
      });
      // Don't throw - metadata generation failure shouldn't break avatar creation
      // Metadata can be generated on-demand later via API endpoints
    }
  }

  /**
   * Generate multiple avatars for different styles in batch
   * 
   * @param imageBase64 - Base64 encoded image data URL
   * @param stylePrompts - Array of style descriptions
   * @param userId - User ID making the request (required, for database association)
   * @returns Promise resolving to array of generated avatar URLs
   */
  static async generateAvatarBatch(
    imageBase64: string,
    stylePrompts: string[],
    userId: string
  ): Promise<Array<{ styleId: string; imageUrl: string; status: 'success' | 'error' }>> {
    const startTime = Date.now();
    
    try {
      if (!Array.isArray(stylePrompts) || stylePrompts.length === 0) {
        throw new BadRequestError('Style prompts must be a non-empty array');
      }

      if (stylePrompts.length > 10) {
        throw new BadRequestError('Maximum 10 styles can be processed at once');
      }

      logger.info('Generating avatar batch', {
        userId,
        styleCount: stylePrompts.length,
      });

      const results: Array<{ styleId: string; imageUrl: string; status: 'success' | 'error' }> = [];

      // Process each style sequentially to avoid overwhelming the API
      for (let i = 0; i < stylePrompts.length; i++) {
        const stylePrompt = stylePrompts[i];
        const styleId = `style-${i}`;

        try {
          const imageUrl = await this.generateAvatar(imageBase64, stylePrompt, userId);
          results.push({
            styleId,
            imageUrl,
            status: 'success',
          });
        } catch (error: any) {
          logger.warn('Failed to generate avatar for style', {
            styleId,
            userId,
            error: error.message,
          });
          results.push({
            styleId,
            imageUrl: '',
            status: 'error',
          });
        }
      }

      const duration = Date.now() - startTime;
      const successCount = results.filter(r => r.status === 'success').length;
      
      logger.info('Avatar batch generation completed', {
        userId,
        duration: `${duration}ms`,
        total: stylePrompts.length,
        successful: successCount,
        failed: stylePrompts.length - successCount,
      });

      return results;
    } catch (error: any) {
      const duration = Date.now() - startTime;
      
      logger.error('Avatar batch generation failed', {
        userId,
        error: error.message,
        duration: `${duration}ms`,
      });

      throw error;
    }
  }

  /**
   * Get user's avatar generation history
   * 
   * @param userId - User ID to fetch avatars for
   * @param options - Query options (status filter, limit, offset)
   * @returns Promise resolving to array of avatar requests
   */
  static async getUserAvatars(
    userId: string,
    options: {
      status?: 'pending' | 'processing' | 'completed' | 'failed' | 'all';
      limit?: number;
      offset?: number;
    } = {}
  ) {
    try {
      const { status = 'all', limit = 100, offset = 0 } = options;

      const where: any = {
        userId,
        deletedAt: null, // Only non-deleted avatars
      };

      if (status !== 'all') {
        where.status = status;
      }

      const avatars = await prisma.avatarForgeRequest.findMany({
        where,
        orderBy: {
          createdAt: 'desc',
        },
        take: limit,
        skip: offset,
        select: {
          id: true,
          userId: true,
          stylePrompt: true,
          inputImageUrl: true,
          outputImageUrl: true,
          status: true,
          errorMessage: true,
          processingTimeMs: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      const total = await prisma.avatarForgeRequest.count({ where });

      return {
        avatars,
        total,
        limit,
        offset,
      };
    } catch (error: any) {
      logger.error('Failed to get user avatars', {
        userId,
        error: error.message,
      });
      throw new InternalServerError('Failed to retrieve avatars');
    }
  }
}

