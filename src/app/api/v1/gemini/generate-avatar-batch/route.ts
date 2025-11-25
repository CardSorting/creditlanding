import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { validateRequest } from '@/lib/server/api/validator';
import { z } from 'zod';
import { AvatarService } from '@server/domains/gemini/services/avatarService';
import { prisma } from '@/lib/server/infrastructure/database/prisma';
import logger from '@server/shared/utils/logger';

type AvatarBatchResult = {
  styleId: string;
  imageUrl: string;
  status: 'success' | 'error';
};

type EnhancedAvatarBatchResult = AvatarBatchResult & {
  avatarId?: string;
  nftMetadataUrl?: string;
};

type AvatarRecord = {
  id: string;
  outputImageUrl: string | null;
};

const generateAvatarBatchSchema = z.object({
  imageBase64: z
    .string()
    .min(1, 'Image is required')
    .refine(
      (val) => val.startsWith('data:image/'),
      'Image must be a valid data URL starting with "data:image/"'
    ),
  stylePrompts: z
    .array(z.string().min(1))
    .min(1, 'At least one style prompt is required')
    .max(10, 'Maximum 10 styles can be processed at once'),
});

/**
 * POST /api/v1/gemini/generate-avatar-batch
 * Generate multiple avatars with different styles in one request
 * Requires authentication
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const startTime = Date.now();
  const user = await requireAuth(request);
  
  const body = await request.json();
  const validated = validateRequest(body, generateAvatarBatchSchema);
  
  const userId = user.userId || user.id;
  if (!userId) {
    throw new BadRequestError('User ID not found in authentication token');
  }

  logger.debug('Processing avatar batch generation request', {
    userId,
    styleCount: validated.stylePrompts.length,
  });

  const results = await AvatarService.generateAvatarBatch(
    validated.imageBase64,
    validated.stylePrompts,
    userId
  );

  const duration = Date.now() - startTime;
  const successCount = results.filter((r: AvatarBatchResult) => r.status === 'success').length;

  logger.info('Avatar batch generation completed', {
    userId,
    duration: `${duration}ms`,
    total: validated.stylePrompts.length,
    successful: successCount,
    failed: validated.stylePrompts.length - successCount,
  });

  // Fetch avatar IDs for successful generations
  const avatarIds = await prisma.avatarForgeRequest.findMany({
    where: {
      userId,
      status: 'completed',
      outputImageUrl: { in: results.filter((r: AvatarBatchResult) => r.status === 'success').map((r: AvatarBatchResult) => r.imageUrl) },
    },
    orderBy: {
      createdAt: 'desc',
    },
    take: successCount,
    select: {
      id: true,
      outputImageUrl: true,
    },
  });

  const baseUrl = `${request.nextUrl.protocol}//${request.nextUrl.host}`;

  // Enhance results with avatar IDs and NFT metadata URLs
  const enhancedResults: EnhancedAvatarBatchResult[] = results.map((result: AvatarBatchResult) => {
    if (result.status === 'success') {
      const avatarRecord = avatarIds.find((a: AvatarRecord) => a.outputImageUrl === result.imageUrl);
      return {
        ...result,
        avatarId: avatarRecord?.id,
        nftMetadataUrl: avatarRecord?.id 
          ? `${baseUrl}/api/v1/gemini/metadata/${avatarRecord.id}`
          : undefined,
      };
    }
    return result;
  });

  return ApiResponseHelper.success(
    {
      results: enhancedResults,
      metadata: {
        generatedAt: new Date().toISOString(),
        processingTimeMs: duration,
        totalStyles: validated.stylePrompts.length,
        successfulGenerations: successCount,
        failedGenerations: validated.stylePrompts.length - successCount,
        nftMetadataAvailable: true,
        nftMetadataFormats: ['opensea', 'rarible', 'foundation', 'superrare', 'knownorigin', 'zora'],
      },
    },
    `Avatar batch generation completed: ${successCount}/${validated.stylePrompts.length} successful`
  );
});

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

