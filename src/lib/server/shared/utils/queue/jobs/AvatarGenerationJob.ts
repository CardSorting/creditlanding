/**
 * Avatar Generation Job
 * Job processor for avatar generation
 */

import { JobExecutionContext } from './BaseJobProcessor';
import { BaseJobProcessor } from './BaseJobProcessor';
import { AvatarService } from '../../../../domains/gemini/services/avatarService';
import { prisma } from '../../../../infrastructure/database/prisma';
import logger from '../../../../utils/logger';

export interface AvatarGenerationJobData {
  imageBase64: string;
  stylePrompt: string;
  userId: string; // Required for avatar generation
}

export interface AvatarGenerationJobResult {
  imageUrl: string;
  avatarId?: string;
}

export class AvatarGenerationJobProcessor extends BaseJobProcessor<AvatarGenerationJobData> {
  protected getJobName(): string {
    return 'avatar generation';
  }

  protected getJobMetadata(job: any): Record<string, any> {
    return {
      userId: job.data.userId,
      stylePromptLength: job.data.stylePrompt?.length || 0,
    };
  }

  protected getResultMetadata(context: JobExecutionContext<AvatarGenerationJobData>): Record<string, any> {
    const result = (context as any).result as AvatarGenerationJobResult | undefined;
    return {
      userId: context.job.data.userId,
      imageUrl: result?.imageUrl,
      avatarId: result?.avatarId,
    };
  }

  protected async executeJob(context: JobExecutionContext<AvatarGenerationJobData>): Promise<void> {
    const { job } = context;
    const { imageBase64, stylePrompt, userId } = job.data;

    // Generate the avatar using AvatarService
    const imageUrl = await AvatarService.generateAvatar(
      imageBase64,
      stylePrompt,
      userId
    );

    // Fetch the created avatar record to get its ID
    let avatarId: string | undefined;
    try {
      const avatarRecord = await prisma.avatarForgeRequest.findFirst({
        where: {
          userId,
          stylePrompt,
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
      
      avatarId = avatarRecord?.id;
      
      if (avatarId) {
        logger.debug('Avatar ID retrieved for job result', {
          jobId: job.id,
          avatarId,
          imageUrl,
        });
      } else {
        logger.warn('Avatar ID not found after generation', {
          jobId: job.id,
          userId,
          imageUrl,
        });
      }
    } catch (error: any) {
      // Non-critical error - log but don't fail the job
      logger.warn('Failed to fetch avatar ID (non-critical)', {
        jobId: job.id,
        error: error.message,
        imageUrl,
      });
    }

    // Validate imageUrl before storing result
    if (!imageUrl || typeof imageUrl !== 'string' || imageUrl.trim().length === 0) {
      const errorMessage = 'Avatar generation completed but returned invalid imageUrl';
      logger.error(errorMessage, {
        jobId: job.id,
        imageUrl,
        imageUrlType: typeof imageUrl,
      });
      throw new Error(errorMessage);
    }

    // Store result in context for queue system and logging
    // Ensure result is always properly structured
    const result: AvatarGenerationJobResult = {
      imageUrl: imageUrl.trim(), // Normalize by trimming whitespace
      ...(avatarId ? { avatarId } : {}), // Only include avatarId if present
    };

    (context as any).result = result;

    // Log successful result storage
    logger.info('Avatar generation result stored in context', {
      jobId: job.id,
      hasImageUrl: true,
      hasAvatarId: Boolean(avatarId),
      imageUrlLength: result.imageUrl.length,
    });
  }
}

