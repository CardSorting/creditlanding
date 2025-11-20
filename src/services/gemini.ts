/**
 * Frontend service for generating images via the backend API
 * This service calls the backend Express server which handles
 * the Gemini API integration securely.
 */

const getApiUrl = (): string => {
  // Use environment variable if set, otherwise default to localhost:3000
  return import.meta.env.VITE_API_URL || 'http://localhost:3000';
};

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
  const apiUrl = getApiUrl();
  const endpoint = `${apiUrl}/api/gemini/generate-image`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        baseImageBase64,
        overlayImageBase64,
        prompt,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage =
        errorData.message ||
        errorData.error ||
        `HTTP error! status: ${response.status}`;
      throw new Error(errorMessage);
    }

    const apiResponse = await response.json();

    // Handle the standardized API response structure
    if (!apiResponse.success || !apiResponse.data) {
      throw new Error(
        apiResponse.message || 'Failed to generate image from server response'
      );
    }

    const data = apiResponse.data as GenerateImageResponse;

    if (!data.imageDataUrl) {
      throw new Error('No image data received from the server');
    }

    return data.imageDataUrl;
  } catch (error: any) {
    // Re-throw if it's already an Error with a message
    if (error instanceof Error) {
      throw error;
    }

    // Handle network errors
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Failed to connect to the server. Please ensure the backend is running.'
      );
    }

    throw new Error(
      error.message || 'Failed to generate image. Please try again.'
    );
  }
};
