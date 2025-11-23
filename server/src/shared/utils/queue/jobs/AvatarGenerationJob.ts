/**
 * Avatar Generation Job
 * Job processor for avatar generation
 */

import { Job, QueueProcessor } from '../types';
import { AvatarService } from '../../../../domains/gemini/services/avatarService';
import logger from '../../logger';

export interface AvatarGenerationJobData {
  imageBase64: string;
  stylePrompt: string;
  userId: string; // Required for avatar generation
}

export interface AvatarGenerationJobResult {
  imageUrl: string;
  avatarId?: string;
}

export class AvatarGenerationJobProcessor implements QueueProcessor<AvatarGenerationJobData> {
  async process(job: Job<AvatarGenerationJobData>): Promise<void> {
    const { imageBase64, stylePrompt, userId } = job.data;

    logger.info('Processing avatar generation job', {
      jobId: job.id,
      userId,
      stylePromptLength: stylePrompt?.length || 0,
    });

    try {
      // Generate the avatar using AvatarService
      const imageUrl = await AvatarService.generateAvatar(
        imageBase64,
        stylePrompt,
        userId
      );

      // Return result - the queue system will store it
      const result: AvatarGenerationJobResult = {
        imageUrl,
      };

      logger.info('Avatar generation job completed', {
        jobId: job.id,
        userId,
        imageUrl: result.imageUrl,
        duration: job.startedAt
          ? Date.now() - job.startedAt.getTime()
          : undefined,
      });

      // Result is stored in job.result by the queue system
      // We don't need to return it
    } catch (error) {
      logger.error('Avatar generation job failed', {
        jobId: job.id,
        userId,
        attempt: job.attempts,
        maxAttempts: job.maxAttempts,
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
      throw error; // Re-throw to trigger retry logic
    }
  }

  /**
   * Handle job timeout
   */
  async onTimeout(job: Job<AvatarGenerationJobData>): Promise<void> {
    logger.error('Avatar generation job timed out', {
      jobId: job.id,
      userId: job.data.userId,
      timeout: job.timeout,
    });
  }

  /**
   * Progress callback
   */
  onProgress?(job: Job<AvatarGenerationJobData>, progress: number): void {
    logger.debug('Avatar generation progress', {
      jobId: job.id,
      progress,
    });
  }
}

