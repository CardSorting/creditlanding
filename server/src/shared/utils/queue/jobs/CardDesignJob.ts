/**
 * Card Design Job
 * Job processor for card designer image generation
 */

import { Job, QueueProcessor } from '../types';
import { GeminiService } from '../../../../domains/gemini/services/geminiService';
import logger from '../../logger';

export interface CardDesignJobData {
  baseImageBase64: string;
  overlayImageBase64: string | null;
  prompt: string;
  userId?: string;
}

export interface CardDesignJobResult {
  imageDataUrl: string;
}

export class CardDesignJobProcessor implements QueueProcessor<CardDesignJobData> {
  async process(job: Job<CardDesignJobData>): Promise<void> {
    const { baseImageBase64, overlayImageBase64, prompt } = job.data;

    logger.info('Processing card design job', {
      jobId: job.id,
      hasOverlay: Boolean(overlayImageBase64),
      promptLength: prompt?.length || 0,
      userId: job.data.userId,
    });

    try {
      // Generate the image using GeminiService
      const imageDataUrl = await GeminiService.generateEditedImage({
        baseImageBase64,
        overlayImageBase64: overlayImageBase64 || null,
        prompt,
      });

      // Return result - the queue system will store it
      const result: CardDesignJobResult = {
        imageDataUrl,
      };

      logger.info('Card design job completed', {
        jobId: job.id,
        imageDataUrl: result.imageDataUrl,
        duration: job.startedAt
          ? Date.now() - job.startedAt.getTime()
          : undefined,
      });

      // Result is stored in job.result by the queue system
      // We don't need to return it
    } catch (error) {
      logger.error('Card design job failed', {
        jobId: job.id,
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
  async onTimeout(job: Job<CardDesignJobData>): Promise<void> {
    logger.error('Card design job timed out', {
      jobId: job.id,
      timeout: job.timeout,
    });
  }

  /**
   * Progress callback
   */
  onProgress?(job: Job<CardDesignJobData>, progress: number): void {
    logger.debug('Card design progress', {
      jobId: job.id,
      progress,
    });
  }
}

