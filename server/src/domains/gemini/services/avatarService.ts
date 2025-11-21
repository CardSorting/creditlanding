import { GeminiService } from './geminiService';
import logger from '../../../shared/utils/logger';
import { BadRequestError } from '../../../shared/errors';

/**
 * Avatar generation service
 * Handles the specific logic for generating avatars using Gemini AI
 */
export class AvatarService {
  /**
   * Generate an avatar based on an input image and a specific style
   * 
   * @param imageBase64 - Base64 encoded image data URL
   * @param stylePrompt - Style description for the avatar transformation
   * @returns Promise resolving to the generated avatar image as a data URL
   */
  static async generateAvatar(
    imageBase64: string,
    stylePrompt: string
  ): Promise<string> {
    const startTime = Date.now();
    
    try {
      // Validate inputs
      if (!imageBase64 || typeof imageBase64 !== 'string') {
        throw new BadRequestError('Image is required and must be a string');
      }

      if (!stylePrompt || typeof stylePrompt !== 'string') {
        throw new BadRequestError('Style prompt is required and must be a string');
      }

      // Construct the comprehensive avatar generation prompt
      const avatarPrompt = `Generate a high-quality profile picture/avatar based on this input image. 
Transform the subject into the following style: ${stylePrompt}. 
Keep the main facial features recognizable but heavily apply the artistic style. 
Ensure the composition is centered and suitable for a social media profile picture.
The output should be a professional, high-resolution avatar that maintains the person's identity while fully embracing the artistic style.`;

      logger.info('Generating avatar with style', {
        stylePromptLength: stylePrompt.length,
        hasImage: Boolean(imageBase64),
      });

      // Use the existing Gemini service to generate the image
      const generatedImageUrl = await GeminiService.generateEditedImage({
        baseImageBase64: imageBase64,
        overlayImageBase64: null, // Avatars don't use overlay images
        prompt: avatarPrompt,
      });

      const duration = Date.now() - startTime;
      
      logger.info('Avatar generated successfully', {
        duration: `${duration}ms`,
        style: stylePrompt.substring(0, 50),
      });

      return generatedImageUrl;
    } catch (error: any) {
      const duration = Date.now() - startTime;
      
      logger.error('Avatar generation failed', {
        error: error.message,
        duration: `${duration}ms`,
        style: stylePrompt?.substring(0, 50),
      });

      throw error;
    }
  }

  /**
   * Generate multiple avatars for different styles in batch
   * 
   * @param imageBase64 - Base64 encoded image data URL
   * @param stylePrompts - Array of style descriptions
   * @returns Promise resolving to array of generated avatar URLs
   */
  static async generateAvatarBatch(
    imageBase64: string,
    stylePrompts: string[]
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
        styleCount: stylePrompts.length,
      });

      const results: Array<{ styleId: string; imageUrl: string; status: 'success' | 'error' }> = [];

      // Process each style sequentially to avoid overwhelming the API
      for (let i = 0; i < stylePrompts.length; i++) {
        const stylePrompt = stylePrompts[i];
        const styleId = `style-${i}`;

        try {
          const imageUrl = await this.generateAvatar(imageBase64, stylePrompt);
          results.push({
            styleId,
            imageUrl,
            status: 'success',
          });
        } catch (error: any) {
          logger.warn('Failed to generate avatar for style', {
            styleId,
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
        duration: `${duration}ms`,
        total: stylePrompts.length,
        successful: successCount,
        failed: stylePrompts.length - successCount,
      });

      return results;
    } catch (error: any) {
      const duration = Date.now() - startTime;
      
      logger.error('Avatar batch generation failed', {
        error: error.message,
        duration: `${duration}ms`,
      });

      throw error;
    }
  }
}

