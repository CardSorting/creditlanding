import { GoogleGenAI, Modality } from '@google/genai';
import { config } from '../../../infrastructure/config';
import logger from '../../../shared/utils/logger';
import { BadRequestError, InternalServerError } from '../../../shared/errors';

// Constants
const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB per image (base64 decoded)
const MAX_PROMPT_LENGTH = 5000;
const MIN_PROMPT_LENGTH = 10;
const GEMINI_API_TIMEOUT_MS = 60000; // 60 seconds
const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];

// Helper to strip data URL prefix
const stripBase64Prefix = (base64Str: string): string => {
  return base64Str.replace(/^data:image\/\w+;base64,/, '');
};

// Helper to determine mime type
const getMimeType = (base64Str: string): string => {
  const match = base64Str.match(/^data:(image\/\w+);base64,/);
  return match ? match[1] : 'image/png'; // Default to png if unknown
};

// Helper to calculate base64 decoded size
const getBase64Size = (base64Str: string): number => {
  const base64Data = stripBase64Prefix(base64Str);
  // Base64 encoding increases size by ~33%, so we calculate the decoded size
  return Math.ceil((base64Data.length * 3) / 4);
};

// Helper to validate image format
const validateImageFormat = (base64Str: string, fieldName: string): void => {
  const mimeType = getMimeType(base64Str);
  
  if (!ALLOWED_IMAGE_TYPES.includes(mimeType.toLowerCase())) {
    throw new BadRequestError(
      `${fieldName} must be one of: PNG, JPEG, JPG, GIF, or WEBP. Received: ${mimeType}`
    );
  }
};

// Helper to validate image size
const validateImageSize = (base64Str: string, fieldName: string): void => {
  const size = getBase64Size(base64Str);
  
  if (size > MAX_IMAGE_SIZE_BYTES) {
    const maxSizeMB = (MAX_IMAGE_SIZE_BYTES / (1024 * 1024)).toFixed(2);
    throw new BadRequestError(
      `${fieldName} is too large. Maximum size is ${maxSizeMB}MB.`
    );
  }
  
  if (size === 0) {
    throw new BadRequestError(`${fieldName} appears to be empty or invalid.`);
  }
};

// Helper to sanitize prompt
const sanitizePrompt = (prompt: string): string => {
  // Remove excessive whitespace
  let sanitized = prompt.trim().replace(/\s+/g, ' ');
  
  // Remove potentially dangerous patterns (basic sanitization)
  // In production, you might want more sophisticated sanitization
  sanitized = sanitized.replace(/[<>]/g, '');
  
  return sanitized;
};

// Helper to create timeout promise
const createTimeoutPromise = (timeoutMs: number): Promise<never> => {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new InternalServerError('Request timeout: Gemini API did not respond in time'));
    }, timeoutMs);
  });
};

export interface GenerateImageRequest {
  baseImageBase64: string;
  overlayImageBase64: string | null;
  prompt: string;
}

export class GeminiService {
  private static ai: GoogleGenAI | null = null;

  /**
   * Initialize Gemini AI client
   */
  private static initializeClient(): GoogleGenAI {
    if (!config.gemini.enabled || !config.gemini.apiKey) {
      throw new InternalServerError('Gemini API is not configured');
    }

    if (!this.ai) {
      this.ai = new GoogleGenAI({ apiKey: config.gemini.apiKey });
      logger.info('Gemini AI client initialized');
    }

    return this.ai;
  }

  /**
   * Generate edited image using Gemini API
   * 
   * @param request - The image generation request
   * @returns Promise resolving to the generated image as a data URL
   * @throws BadRequestError for invalid inputs
   * @throws InternalServerError for API failures or timeouts
   */
  static async generateEditedImage(
    request: GenerateImageRequest
  ): Promise<string> {
    const startTime = Date.now();
    
    try {
      const { baseImageBase64, overlayImageBase64, prompt } = request;

      // Validate base image
      if (!baseImageBase64 || typeof baseImageBase64 !== 'string') {
        throw new BadRequestError('Base image is required and must be a string');
      }

      // Validate and sanitize prompt
      if (!prompt || typeof prompt !== 'string') {
        throw new BadRequestError('Prompt is required and must be a string');
      }

      const sanitizedPrompt = sanitizePrompt(prompt);
      
      if (sanitizedPrompt.length < MIN_PROMPT_LENGTH) {
        throw new BadRequestError(
          `Prompt must be at least ${MIN_PROMPT_LENGTH} characters long`
        );
      }

      if (sanitizedPrompt.length > MAX_PROMPT_LENGTH) {
        throw new BadRequestError(
          `Prompt must be less than ${MAX_PROMPT_LENGTH} characters long`
        );
      }

      // Validate base image format and size
      validateImageFormat(baseImageBase64, 'Base image');
      validateImageSize(baseImageBase64, 'Base image');

      // Validate overlay image if provided
      if (overlayImageBase64) {
        if (typeof overlayImageBase64 !== 'string') {
          throw new BadRequestError('Overlay image must be a string if provided');
        }
        validateImageFormat(overlayImageBase64, 'Overlay image');
        validateImageSize(overlayImageBase64, 'Overlay image');
      }

      // Initialize client
      const ai = this.initializeClient();

      // Construct parts array with proper typing
      const parts: Array<{
        inlineData?: { mimeType: string; data: string };
        text?: string;
      }> = [];

      // 1. Base Image
      parts.push({
        inlineData: {
          mimeType: getMimeType(baseImageBase64),
          data: stripBase64Prefix(baseImageBase64),
        },
      });

      // 2. Overlay Image (if provided)
      if (overlayImageBase64) {
        parts.push({
          inlineData: {
            mimeType: getMimeType(overlayImageBase64),
            data: stripBase64Prefix(overlayImageBase64),
          },
        });
      }

      // 3. Text Prompt
      parts.push({
        text: sanitizedPrompt,
      });

      logger.info('Generating image with Gemini API', {
        hasOverlay: Boolean(overlayImageBase64),
        promptLength: sanitizedPrompt.length,
        baseImageSize: getBase64Size(baseImageBase64),
        overlayImageSize: overlayImageBase64 ? getBase64Size(overlayImageBase64) : 0,
      });

      // Call Gemini API with timeout
      const apiCall = ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: parts,
        },
        config: {
          responseModalities: [Modality.IMAGE],
        },
      });

      const timeoutPromise = createTimeoutPromise(GEMINI_API_TIMEOUT_MS);

      const response = await Promise.race([apiCall, timeoutPromise]);

      // Extract the image from the response
      const generatedPart = response.candidates?.[0]?.content?.parts?.[0];

      if (!generatedPart?.inlineData?.data) {
        // Check if there's a safety rating or error in the response
        const finishReason = response.candidates?.[0]?.finishReason;
        const safetyRatings = response.candidates?.[0]?.safetyRatings;

        if (finishReason && finishReason !== 'STOP') {
          logger.warn('Gemini API returned non-STOP finish reason', {
            finishReason,
            safetyRatings,
          });
          throw new BadRequestError(
            `Image generation was blocked. Reason: ${finishReason}`
          );
        }

        if (safetyRatings && safetyRatings.length > 0) {
          const blockedRatings = safetyRatings.filter(
            (rating: any) => rating.probability === 'HIGH'
          );
          if (blockedRatings.length > 0) {
            throw new BadRequestError(
              'Image generation was blocked due to safety concerns'
            );
          }
        }

        throw new InternalServerError('No image data received from Gemini API');
      }

      // Return as data URL
      const imageDataUrl = `data:image/png;base64,${generatedPart.inlineData.data}`;
      const duration = Date.now() - startTime;

      logger.info('Image generated successfully via Gemini API', {
        duration: `${duration}ms`,
        imageSize: generatedPart.inlineData.data.length,
      });

      return imageDataUrl;
    } catch (error: any) {
      const duration = Date.now() - startTime;

      // Re-throw known errors
      if (error instanceof BadRequestError || error instanceof InternalServerError) {
        logger.warn('Gemini service validation/processing error', {
          error: error.message,
          duration: `${duration}ms`,
        });
        throw error;
      }

      // Handle timeout errors
      if (error.message && error.message.includes('timeout')) {
        logger.error('Gemini API timeout', {
          duration: `${duration}ms`,
          timeout: GEMINI_API_TIMEOUT_MS,
        });
        throw new InternalServerError(
          'Image generation timed out. Please try again with smaller images.'
        );
      }

      // Handle API errors
      logger.error('Gemini API error', {
        error: error.message,
        stack: error.stack,
        duration: `${duration}ms`,
        errorCode: error.code,
      });

      // Wrap unknown errors with a user-friendly message
      throw new InternalServerError(
        'Failed to generate image. Please check your inputs and try again.'
      );
    }
  }
}

