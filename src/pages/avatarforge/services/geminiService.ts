import { GoogleGenAI } from "@google/genai";

// Initialize the Gemini API client
// Using Vite environment variables (import.meta.env)
// Note: Vite only exposes environment variables prefixed with VITE_
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
if (!apiKey) {
  console.warn('VITE_GEMINI_API_KEY not found in environment variables');
}

const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

/**
 * Generates an avatar based on an input image and a specific style.
 * Uses the 'nano banana' (gemini-2.5-flash-image) model.
 */
export const generateAvatarImage = async (
  imageBase64: string, 
  stylePrompt: string
): Promise<string> => {
  if (!ai) {
    throw new Error("Gemini API key is not configured. Please set VITE_GEMINI_API_KEY environment variable.");
  }

  try {
    // Remove data:image/png;base64, prefix if present for the API call data
    const base64Data = imageBase64.split(',')[1] || imageBase64;
    const mimeType = imageBase64.match(/data:([^;]+);/)?.[1] || 'image/jpeg';

    const prompt = `Generate a high-quality profile picture/avatar based on this input image. 
    Transform the subject into the following style: ${stylePrompt}. 
    Keep the main facial features recognizable but heavily apply the artistic style. 
    Ensure the composition is centered and suitable for a social media profile picture.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          },
          {
            text: prompt
          }
        ]
      },
      // Nano banana (gemini-2.5-flash-image) does not support complex generationConfig like responseSchema
      // or responseMimeType in the way text models do for JSON. 
      // It returns parts with inlineData for images.
    });

    // Iterate through parts to find the image
    if (response.candidates && response.candidates.length > 0) {
      const parts = response.candidates[0].content.parts;
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
        }
      }
    }

    throw new Error("No image data found in response.");
  } catch (error) {
    console.error("Error generating avatar:", error);
    throw error;
  }
};

