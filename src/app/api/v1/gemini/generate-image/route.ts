import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { validateRequest } from '@/lib/api/validator';
import { geminiImageGenerationSchema } from '@server/domains/gemini/validators';
import { GeminiService } from '@server/domains/gemini/services/geminiService';
import logger from '@server/shared/utils/logger';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * POST /api/v1/gemini/generate-image
 * Generate image using Gemini AI
 * Rate limited to 10 requests per 15 minutes. Maximum request size is 10MB.
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const startTime = Date.now();
  
  const body = await request.json();
  
  // Validate request body
  const validated = validateRequest(body, geminiImageGenerationSchema) as {
    baseImageBase64: string;
    overlayImageBase64?: string;
    prompt: string;
  };
  
  // Additional validation
  if (!validated.baseImageBase64) {
    throw new BadRequestError('Base image is required');
  }

  if (!validated.prompt) {
    throw new BadRequestError('Prompt is required');
  }

  logger.debug('Processing image generation request', {
    hasOverlay: Boolean(validated.overlayImageBase64),
    promptLength: validated.prompt?.length || 0,
  });

  const imageDataUrl = await GeminiService.generateEditedImage({
    baseImageBase64: validated.baseImageBase64,
    overlayImageBase64: validated.overlayImageBase64 || null,
    prompt: validated.prompt,
  });

  const duration = Date.now() - startTime;

  logger.info('Image generation completed successfully', {
    duration: `${duration}ms`,
  });

  return ApiResponseHelper.success(
    {
      imageDataUrl,
      metadata: {
        generatedAt: new Date().toISOString(),
        processingTimeMs: duration,
      },
    },
    'Image generated successfully'
  );
});

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

