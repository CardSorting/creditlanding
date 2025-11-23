/**
 * Trait Generation Job
 * Job processor for drop trait generation with progress tracking
 */

import { JobExecutionContext } from './BaseJobProcessor';
import { BaseJobProcessor } from './BaseJobProcessor';
import { DropTraitGenerationService } from '../../../../domains/drops/services/dropTraitGenerationService';
import { TraitGenerationConfig } from '../../../../shared/utils/styleFactory/types';

export interface TraitGenerationJobData {
  listingId: string;
  config: TraitGenerationConfig;
}

export class TraitGenerationJobProcessor extends BaseJobProcessor<TraitGenerationJobData> {
  protected getJobName(): string {
    return 'trait generation';
  }

  protected getJobMetadata(job: any): Record<string, any> {
    return {
      listingId: job.data.listingId,
      stockLimit: job.data.config.stockLimit,
      styleId: job.data.config.styleId,
      priority: job.priority,
    };
  }

  protected getResultMetadata(context: JobExecutionContext<TraitGenerationJobData>): Record<string, any> {
    return {
      listingId: context.job.data.listingId,
    };
  }

  protected async executeJob(context: JobExecutionContext<TraitGenerationJobData>): Promise<void> {
    const { job } = context;
    const { listingId, config } = job.data;

    // Note: Progress tracking would need to be integrated into DropTraitGenerationService
    // For now, we'll simulate progress updates
    // In a full implementation, the service would call a progress callback
    
    await DropTraitGenerationService.generateDropTraits(listingId, config);
  }
}

