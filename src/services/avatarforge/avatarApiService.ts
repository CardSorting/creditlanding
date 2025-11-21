/**
 * Avatar Generation API Service
 * 
 * This service handles communication with the backend API for avatar generation.
 * It provides a clean separation between the frontend and backend processing.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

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
 * @returns Promise resolving to the generated avatar image URL
 */
export const generateAvatar = async (
  imageBase64: string,
  stylePrompt: string
): Promise<string> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/gemini/generate-avatar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        imageBase64,
        stylePrompt,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Failed to generate avatar' }));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const data: AvatarGenerationResponse = await response.json();
    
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
    const response = await fetch(`${API_BASE_URL}/api/v1/gemini/generate-avatar-batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        imageBase64,
        stylePrompts,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Failed to generate avatars' }));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const data: AvatarBatchGenerationResponse = await response.json();
    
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

