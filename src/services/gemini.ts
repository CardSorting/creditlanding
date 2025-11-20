import { apiPost, ApiError } from '../utils/api';

/**
 * Frontend service for generating images via the backend API
 * This service calls the backend Express server which handles
 * the Gemini API integration securely.
 */

export interface GenerateImageRequest {
  baseImageBase64: string;
  overlayImageBase64: string | null;
  prompt: string;
}

export interface GenerateImageResponse {
  imageDataUrl: string;
}

/**
 * Generate an edited image using the backend Gemini API endpoint
 */
export const generateEditedImage = async (
  baseImageBase64: string,
  overlayImageBase64: string | null,
  prompt: string
): Promise<string> => {
  try {
    const data = await apiPost<GenerateImageResponse>(
      '/api/gemini/generate-image',
      {
        baseImageBase64,
        overlayImageBase64,
        prompt,
      },
      {
        skipAuth: true,
        timeoutMs: 30000,
      }
    );

    if (!data?.imageDataUrl) {
      throw new Error('No image data received from the server');
    }

    return data.imageDataUrl;
  } catch (error: any) {
    if (error instanceof ApiError) {
      if (error.status === 408) {
        throw new Error('Image generation timed out. Please retry once your connection is stable.');
      }
      throw new Error(error.message || 'Failed to generate image. Please try again.');
    }

    if (error instanceof Error) {
      // Handle network errors
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error(
          'Network error while contacting the server. Please ensure the backend is running.'
        );
      }
      throw error;
    }

    throw new Error('Failed to generate image. Please try again.');
  }
};
