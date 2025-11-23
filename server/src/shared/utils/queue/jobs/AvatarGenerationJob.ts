/**
 * Avatar Generation Job
 * Job processor for avatar generation
 */

import { JobExecutionContext } from './BaseJobProcessor';
import { BaseJobProcessor } from './BaseJobProcessor';
import { AvatarService } from '../../../../domains/gemini/services/avatarService';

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
    return {
      userId: context.job.data.userId,
      imageUrl: (context as any).result?.imageUrl,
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

    // Store result in context for logging
    (context as any).result = { imageUrl };
  }
}

