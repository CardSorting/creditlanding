/**
 * File Upload Job
 * Job processor for asynchronous file uploads to Backblaze
 */

import { JobExecutionContext } from './BaseJobProcessor';
import { BaseJobProcessor } from './BaseJobProcessor';
import { sendCallback, createCallbackPayload } from './utils/JobProcessorHelpers';
import { ServiceNames } from './services/ServiceLocator';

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

export class FileUploadJobProcessor extends BaseJobProcessor<FileUploadJobData> {
  protected getJobName(): string {
    return 'file upload';
  }

  protected getJobMetadata(job: any): Record<string, any> {
    return {
      hasOptions: Boolean(job.data.options),
      hasCallback: Boolean(job.data.callbackUrl),
    };
  }

  protected getResultMetadata(context: JobExecutionContext<FileUploadJobData>): Record<string, any> {
    const result = (context as any).result;
    return {
      fileId: result?.fileId,
      fileName: result?.fileName,
      url: result?.url,
    };
  }

  protected async executeJob(context: JobExecutionContext<FileUploadJobData>): Promise<void> {
    const { job } = context;
    const { dataUrl, options, callbackUrl, metadata } = job.data;

    // Get BackblazeService from service locator
    const BackblazeService = this.getService<{ uploadImageFromDataUrl: (dataUrl: string, options?: any) => Promise<FileUploadJobResult> }>(ServiceNames.BACKBLAZE_SERVICE);
    
    // Upload the file
    const result = await BackblazeService.uploadImageFromDataUrl(dataUrl, options);

    // Store result in context for logging
    (context as any).result = result;

    // If callback URL is provided, notify the caller
    if (callbackUrl) {
      const payload = createCallbackPayload(job.id, 'completed', result, undefined);
      await sendCallback(callbackUrl, { ...payload, metadata });
    }
  }

  protected async logJobFailure(context: JobExecutionContext<FileUploadJobData>, error: unknown): Promise<void> {
    // Call parent implementation
    super.logJobFailure(context, error);

    // Notify callback of failure
    const { job } = context;
    const { callbackUrl, metadata } = job.data;

    if (callbackUrl) {
      const errorInfo = this.extractErrorInfo(error);
      const payload = createCallbackPayload(job.id, 'failed', undefined, errorInfo.message);
      await sendCallback(callbackUrl, { ...payload, metadata });
    }
  }
}

