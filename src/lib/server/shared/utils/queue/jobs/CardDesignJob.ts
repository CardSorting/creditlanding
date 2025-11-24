/**
 * Card Design Job
 * Job processor for card designer image generation
 */

import { JobExecutionContext } from './BaseJobProcessor';
import { BaseJobProcessor } from './BaseJobProcessor';
import { GeminiService } from '../../../../domains/gemini/services/geminiService';

export interface CardDesignJobData {
  baseImageBase64: string;
  overlayImageBase64: string | null;
  prompt: string;
  userId?: string;
}

export interface CardDesignJobResult {
  imageDataUrl: string;
}

export class CardDesignJobProcessor extends BaseJobProcessor<CardDesignJobData> {
  protected getJobName(): string {
    return 'card design';
  }

  protected getJobMetadata(job: any): Record<string, any> {
    return {
      hasOverlay: Boolean(job.data.overlayImageBase64),
      promptLength: job.data.prompt?.length || 0,
      userId: job.data.userId,
    };
  }

  protected getResultMetadata(context: JobExecutionContext<CardDesignJobData>): Record<string, any> {
    return {
      imageDataUrl: (context as any).result?.imageDataUrl,
    };
  }

  protected async executeJob(context: JobExecutionContext<CardDesignJobData>): Promise<void> {
    const { job } = context;
    const { baseImageBase64, overlayImageBase64, prompt } = job.data;

    // Generate the image using GeminiService
    const imageDataUrl = await GeminiService.generateEditedImage({
      baseImageBase64,
      overlayImageBase64: overlayImageBase64 || null,
      prompt,
    });

    // Store result in context for logging
    (context as any).result = { imageDataUrl };
  }
}

