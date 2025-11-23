/**
 * Trait Generation Job
 * Job processor for drop trait generation with progress tracking
 */

import { Job, QueueProcessor } from '../types';
import { DropTraitGenerationService } from '../../../../domains/drops/services/dropTraitGenerationService';
import { TraitGenerationConfig } from '../../../../shared/utils/styleFactory/types';
import logger from '../../logger';

export interface TraitGenerationJobData {
  listingId: string;
  config: TraitGenerationConfig;
}

export class TraitGenerationJobProcessor implements QueueProcessor<TraitGenerationJobData> {
  async process(job: Job<TraitGenerationJobData>): Promise<void> {
    const { listingId, config } = job.data;

    logger.info(`Processing trait generation job`, {
      jobId: job.id,
      listingId,
      stockLimit: config.stockLimit,
      styleId: config.styleId,
      priority: job.priority,
    });

    try {
      // Note: Progress tracking would need to be integrated into DropTraitGenerationService
      // For now, we'll simulate progress updates
      // In a full implementation, the service would call a progress callback
      
      await DropTraitGenerationService.generateDropTraits(listingId, config);
      
      logger.info(`Trait generation job completed`, {
        jobId: job.id,
        listingId,
        duration: job.startedAt
          ? Date.now() - job.startedAt.getTime()
          : undefined,
      });
    } catch (error) {
      logger.error(`Trait generation job failed`, {
        jobId: job.id,
        listingId,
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
  async onTimeout(job: Job<TraitGenerationJobData>): Promise<void> {
    logger.error(`Trait generation job timed out`, {
      jobId: job.id,
      listingId: job.data.listingId,
      timeout: job.timeout,
    });

    // Optionally update database status
    // await updateGenerationStatus(job.data.listingId, 'failed', 0);
  }

  /**
   * Progress callback (would be called by service)
   */
  onProgress?(job: Job<TraitGenerationJobData>, progress: number): void {
    logger.debug(`Trait generation progress`, {
      jobId: job.id,
      listingId: job.data.listingId,
      progress,
    });
  }
}

