import { z } from 'zod';

// Gemini image generation schema with enhanced validation
export const geminiImageGenerationSchema = z.object({
  baseImageBase64: z
    .string()
    .min(1, 'Base image is required')
    .refine(
      (val) => val.startsWith('data:image/'),
      'Base image must be a valid data URL starting with "data:image/"'
    )
    .refine(
      (val) => {
        const base64Data = val.replace(/^data:image\/\w+;base64,/, '');
        return base64Data.length > 0;
      },
      'Base image data is empty'
    ),
  overlayImageBase64: z
    .string()
    .refine(
      (val) => !val || val.startsWith('data:image/'),
      'Overlay image must be a valid data URL starting with "data:image/" if provided'
    )
    .refine(
      (val) => {
        if (!val) return true;
        const base64Data = val.replace(/^data:image\/\w+;base64,/, '');
        return base64Data.length > 0;
      },
      'Overlay image data is empty'
    )
    .optional()
    .nullable(),
  prompt: z
    .string()
    .min(10, 'Prompt must be at least 10 characters long')
    .max(5000, 'Prompt must be less than 5000 characters')
    .refine(
      (val) => val.trim().length >= 10,
      'Prompt cannot be only whitespace'
    ),
});

