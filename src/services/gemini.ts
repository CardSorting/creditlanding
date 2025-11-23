import { apiPost, apiGet, ApiError } from '../utils/api';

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

/**
 * Queue-based image generation
 */

export interface QueueJobResponse {
  jobId: string;
  status: string;
  message: string;
}

export interface JobStatusResponse {
  jobId: string;
  status: string;
  progress: number;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  error?: string;
  result?: {
    imageDataUrl?: string;
  };
}

/**
 * Queue an image generation job
 */
export const queueImageGeneration = async (
  baseImageBase64: string,
  overlayImageBase64: string | null,
  prompt: string
): Promise<string> => {
  try {
    const data = await apiPost<QueueJobResponse>(
      '/api/v1/gemini/generate-image-queue',
      {
        baseImageBase64,
        overlayImageBase64,
        prompt,
      },
      {
        skipAuth: true,
        timeoutMs: 10000,
      }
    );

    if (!data?.jobId) {
      throw new Error('No job ID received from the server');
    }

    return data.jobId;
  } catch (error: any) {
    if (error instanceof ApiError) {
      throw new Error(error.message || 'Failed to queue image generation. Please try again.');
    }
    throw new Error('Failed to queue image generation. Please try again.');
  }
};

/**
 * Get job status
 */
export const getJobStatus = async (jobId: string): Promise<JobStatusResponse> => {
  try {
    const data = await apiGet<JobStatusResponse>(
      `/api/v1/gemini/job/${jobId}/status`,
      {
        skipAuth: true,
        timeoutMs: 5000,
      }
    );

    return data;
  } catch (error: any) {
    if (error instanceof ApiError) {
      throw new Error(error.message || 'Failed to get job status.');
    }
    throw new Error('Failed to get job status.');
  }
};
