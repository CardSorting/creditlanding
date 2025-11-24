import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { BadRequestError } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { validateRequest } from '@/lib/api/validator';
import { z } from 'zod';
import { AvatarService } from '../../../../../../../../server/src/domains/gemini/services/avatarService';
import { prisma } from '../../../../../../../../server/src/infrastructure/database/prisma';
import logger from '../../../../../../../../server/src/shared/utils/logger';
import { apiRouteConfig } from '@/lib/api/route-config';

const generateAvatarSchema = z.object({
  imageBase64: z
    .string()
    .min(1, 'Image is required')
    .refine(
      (val) => val.startsWith('data:image/'),
      'Image must be a valid data URL starting with "data:image/"'
    ),
  stylePrompt: z
    .string()
    .min(1, 'Style prompt is required'),
});

/**
 * POST /api/v1/gemini/generate-avatar
 * Generate avatar using Gemini AI
 * Requires authentication
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const startTime = Date.now();
  const user = await requireAuth(request);
  
  const body = await request.json();
  const validated = validateRequest(body, generateAvatarSchema);
  
  const userId = user.userId || user.id;
  if (!userId) {
    throw new BadRequestError('User ID not found in authentication token');
  }

  logger.debug('Processing avatar generation request', {
    userId,
    stylePromptLength: validated.stylePrompt?.length || 0,
  });

  const imageUrl = await AvatarService.generateAvatar(
    validated.imageBase64,
    validated.stylePrompt,
    userId
  );

  const duration = Date.now() - startTime;

  logger.info('Avatar generation completed successfully', {
    userId,
    duration: `${duration}ms`,
  });

  // Fetch the created avatar to get its ID for metadata info
  const avatarRecord = await prisma.avatarForgeRequest.findFirst({
    where: {
      userId,
      stylePrompt: validated.stylePrompt,
      status: 'completed',
      outputImageUrl: imageUrl,
    },
    orderBy: {
      createdAt: 'desc',
    },
    select: {
      id: true,
    },
  });

  const baseUrl = `${request.nextUrl.protocol}//${request.nextUrl.host}`;

  return ApiResponseHelper.success(
    {
      imageUrl,
      avatarId: avatarRecord?.id,
      metadata: {
        generatedAt: new Date().toISOString(),
        processingTimeMs: duration,
        style: validated.stylePrompt.substring(0, 50),
        nftMetadataAvailable: true,
        nftMetadataUrl: avatarRecord?.id 
          ? `${baseUrl}/api/v1/gemini/metadata/${avatarRecord.id}`
          : undefined,
        nftMetadataFormats: ['opensea', 'rarible', 'foundation', 'superrare', 'knownorigin', 'zora'],
      },
    },
    'Avatar generated successfully with NFT metadata'
  );
});

export const config = apiRouteConfig.dynamic;

