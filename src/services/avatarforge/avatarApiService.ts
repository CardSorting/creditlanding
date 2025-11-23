/**
 * Avatar Generation API Service
 * 
 * This service handles communication with the backend API for avatar generation.
 * It provides a clean separation between the frontend and backend processing.
 * Uses Backblaze for image storage and associates requests with authenticated users.
 */

import { apiPost, apiGet, ApiRequestOptions } from '../../utils/api';

interface AvatarGenerationResponse {
  success: boolean;
  data: {
    imageUrl: string;
    metadata: {
      generatedAt: string;
      processingTimeMs: number;
      style?: string;
    };
  };
  message: string;
}

interface AvatarBatchGenerationResponse {
  success: boolean;
  data: {
    results: Array<{
      styleId: string;
      imageUrl: string;
      status: 'success' | 'error';
    }>;
    metadata: {
      generatedAt: string;
      processingTimeMs: number;
      totalStyles: number;
      successfulGenerations: number;
      failedGenerations: number;
    };
  };
  message: string;
}

/**
 * Generate a single avatar with a specific style
 * 
 * @param imageBase64 - Base64 encoded image data URL
 * @param stylePrompt - Style description for the avatar transformation
 * @returns Promise resolving to the generated avatar image URL (Backblaze CDN URL)
 */
export const generateAvatar = async (
  imageBase64: string,
  stylePrompt: string
): Promise<string> => {
  try {
    const data = await apiPost<AvatarGenerationResponse>(
      '/api/v1/gemini/generate-avatar',
      {
        imageBase64,
        stylePrompt,
      },
      {
        timeoutMs: 60000, // 60 second timeout for image generation
      }
    );
    
    if (!data.success || !data.data?.imageUrl) {
      throw new Error('Invalid response from server');
    }

    return data.data.imageUrl;
  } catch (error) {
    console.error('Error generating avatar:', error);
    throw error;
  }
};

/**
 * Generate multiple avatars with different styles in batch
 * 
 * @param imageBase64 - Base64 encoded image data URL
 * @param stylePrompts - Array of style descriptions
 * @returns Promise resolving to array of generated avatars with their status
 */
export const generateAvatarBatch = async (
  imageBase64: string,
  stylePrompts: string[]
): Promise<Array<{ styleId: string; imageUrl: string; status: 'success' | 'error' }>> => {
  try {
    const data = await apiPost<AvatarBatchGenerationResponse>(
      '/api/v1/gemini/generate-avatar-batch',
      {
        imageBase64,
        stylePrompts,
      },
      {
        timeoutMs: 120000, // 2 minute timeout for batch generation
      }
    );
    
    if (!data.success || !data.data?.results) {
      throw new Error('Invalid response from server');
    }

    return data.data.results;
  } catch (error) {
    console.error('Error generating avatar batch:', error);
    throw error;
  }
};

/**
 * Legacy function for backward compatibility with existing code
 * Maps the old interface to the new backend-based service
 * 
 * @deprecated Use generateAvatar instead
 */
export const generateAvatarImage = async (
  imageBase64: string,
  stylePrompt: string
): Promise<string> => {
  return generateAvatar(imageBase64, stylePrompt);
};

/**
 * Avatar request from the API
 */
export interface AvatarRequest {
  id: string;
  userId: string;
  stylePrompt: string;
  inputImageUrl: string;
  outputImageUrl: string | null;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  errorMessage: string | null;
  processingTimeMs: number | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Response from getMyAvatars API
 */
export interface UserAvatarsResponse {
  avatars: AvatarRequest[];
  total: number;
  limit: number;
  offset: number;
}

/**
 * Get current user's avatar generation history
 * 
 * @param params - Query parameters for filtering and pagination
 * @param options - API request options
 * @returns Promise resolving to user's avatars
 */
export const getMyAvatars = async (
  params?: {
    status?: 'pending' | 'processing' | 'completed' | 'failed' | 'all';
    limit?: number;
    offset?: number;
  },
  options?: ApiRequestOptions
): Promise<UserAvatarsResponse> => {
  try {
    const queryParams = new URLSearchParams();
    if (params?.status) {
      queryParams.append('status', params.status);
    }
    if (params?.limit) {
      queryParams.append('limit', params.limit.toString());
    }
    if (params?.offset) {
      queryParams.append('offset', params.offset.toString());
    }

    const queryString = queryParams.toString();
    const endpoint = `/api/v1/gemini/my-avatars${queryString ? `?${queryString}` : ''}`;

    const data = await apiGet<UserAvatarsResponse>(endpoint, options);
    return data;
  } catch (error) {
    console.error('Error fetching user avatars:', error);
    throw error;
  }
};

/**
 * Queue-based avatar generation
 */

export interface QueueAvatarJobResponse {
  jobId: string;
  status: string;
  message: string;
}

export interface AvatarJobStatusResponse {
  jobId: string;
  status: string;
  progress: number;
  createdAt: string;
  startedAt?: string;
  completedAt?: string;
  error?: string;
  result?: {
    imageUrl?: string;
    avatarId?: string;
  };
}

/**
 * Queue an avatar generation job
 */
export const queueAvatarGeneration = async (
  imageBase64: string,
  stylePrompt: string
): Promise<string> => {
  try {
    const data = await apiPost<QueueAvatarJobResponse>(
      '/api/v1/gemini/generate-avatar-queue',
      {
        imageBase64,
        stylePrompt,
      },
      {
        timeoutMs: 10000,
      }
    );

    if (!data?.jobId) {
      throw new Error('No job ID received from the server');
    }

    return data.jobId;
  } catch (error) {
    console.error('Error queueing avatar generation:', error);
    throw error;
  }
};

/**
 * Get avatar job status
 */
export const getAvatarJobStatus = async (jobId: string): Promise<AvatarJobStatusResponse> => {
  try {
    const data = await apiGet<AvatarJobStatusResponse>(
      `/api/v1/gemini/avatar-job/${jobId}/status`,
      {
        timeoutMs: 5000,
      }
    );

    return data;
  } catch (error) {
    console.error('Error getting avatar job status:', error);
    throw error;
  }
};

