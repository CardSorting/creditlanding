/**
 * File Upload Job
 * Job processor for asynchronous file uploads to Backblaze
 */

import { Job, QueueProcessor } from '../types';
import logger from '../../logger';

export interface FileUploadJobData {
  dataUrl: string;
  options?: {
    userId?: string;
    prefix?: string;
    avatarForgeType?: 'input' | 'output';
    [key: string]: any;
  };
  callbackUrl?: string; // Optional callback URL to notify when upload completes
  metadata?: Record<string, any>;
}

export interface FileUploadJobResult {
  url: string;
  fileId: string;
  fileName: string;
}

export class FileUploadJobProcessor implements QueueProcessor<FileUploadJobData> {
  async process(job: Job<FileUploadJobData>): Promise<void> {
    const { dataUrl, options, callbackUrl, metadata } = job.data;

    logger.info('Processing file upload job', {
      jobId: job.id,
      hasOptions: Boolean(options),
      hasCallback: Boolean(callbackUrl),
    });

    try {
      // Import BackblazeService dynamically to avoid circular dependencies
      const { BackblazeService } = await import('../../../../infrastructure/storage/backblazeService');
      
      // Upload the file
      const result = await BackblazeService.uploadImageFromDataUrl(dataUrl, options);

      logger.info('File upload job completed', {
        jobId: job.id,
        fileId: result.fileId,
        fileName: result.fileName,
        url: result.url,
        duration: job.startedAt
          ? Date.now() - job.startedAt.getTime()
          : undefined,
      });

      // If callback URL is provided, notify the caller
      if (callbackUrl) {
        try {
          await fetch(callbackUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jobId: job.id,
              status: 'completed',
              result,
              metadata,
            }),
          });
        } catch (callbackError) {
          logger.warn('Failed to send upload callback', {
            jobId: job.id,
            callbackUrl,
            error: callbackError instanceof Error ? callbackError.message : String(callbackError),
          });
        }
      }

      // Result is sent via callback if provided, no need to return it
    } catch (error) {
      logger.error('File upload job failed', {
        jobId: job.id,
        attempt: job.attempts,
        maxAttempts: job.maxAttempts,
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });

      // Notify callback of failure
      if (callbackUrl) {
        try {
          await fetch(callbackUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              jobId: job.id,
              status: 'failed',
              error: error instanceof Error ? error.message : String(error),
              metadata,
            }),
          });
        } catch (callbackError) {
          // Ignore callback errors
        }
      }

      throw error; // Re-throw to trigger retry logic
    }
  }

  /**
   * Handle job timeout
   */
  async onTimeout(job: Job<FileUploadJobData>): Promise<void> {
    logger.error('File upload job timed out', {
      jobId: job.id,
      timeout: job.timeout,
    });
  }

  /**
   * Progress callback
   */
  onProgress?(job: Job<FileUploadJobData>, progress: number): void {
    logger.debug('File upload progress', {
      jobId: job.id,
      progress,
    });
  }
}

