/**
 * Document Generation Job
 * Job processor for asynchronous document generation (PDFs, receipts, invoices, etc.)
 */

import { Job, QueueProcessor } from '../types';
import logger from '../../logger';

export type DocumentType = 'receipt' | 'invoice' | 'packing_list' | 'shipping_label';

export interface DocumentGenerationJobData {
  documentType: DocumentType;
  orderId: string;
  format?: 'html' | 'pdf';
  options?: Record<string, any>;
  storageUrl?: string; // Optional URL to store the generated document
}

export interface DocumentGenerationJobResult {
  documentUrl?: string;
  html?: string;
  pdfBuffer?: Buffer;
  success: boolean;
}

export class DocumentGenerationJobProcessor implements QueueProcessor<DocumentGenerationJobData> {
  async process(job: Job<DocumentGenerationJobData>): Promise<void> {
    const { documentType, orderId, format = 'html', options } = job.data;

    logger.info('Processing document generation job', {
      jobId: job.id,
      documentType,
      orderId,
      format,
    });

    try {
      let result: DocumentGenerationJobResult = { success: false };

      switch (documentType) {
        case 'receipt':
          result = await this.generateReceipt(orderId, format, options);
          break;
        case 'invoice':
          result = await this.generateInvoice(orderId, format, options);
          break;
        case 'packing_list':
          result = await this.generatePackingList(orderId, format, options);
          break;
        case 'shipping_label':
          result = await this.generateShippingLabel(orderId, format, options);
          break;
        default:
          throw new Error(`Unknown document type: ${documentType}`);
      }

      // Store document if storage URL is provided
      if (job.data.storageUrl && result.html) {
        try {
          // Upload to storage (could be Backblaze, S3, etc.)
          const { BackblazeService } = await import('../../../../infrastructure/storage/backblazeService');
          const htmlDataUrl = `data:text/html;base64,${Buffer.from(result.html).toString('base64')}`;
          const uploadResult = await BackblazeService.uploadImageFromDataUrl(htmlDataUrl, {
            userId: job.data.options?.userId,
          });
          result.documentUrl = uploadResult.url;
        } catch (storageError) {
          logger.warn('Failed to store generated document', {
            jobId: job.id,
            documentType,
            orderId,
            error: storageError instanceof Error ? storageError.message : String(storageError),
          });
        }
      }

      logger.info('Document generation job completed', {
        jobId: job.id,
        documentType,
        orderId,
        duration: job.startedAt
          ? Date.now() - job.startedAt.getTime()
          : undefined,
        success: result.success,
      });

      // Result is stored in job.result by the queue system
      // We don't need to return it
    } catch (error) {
      logger.error('Document generation job failed', {
        jobId: job.id,
        documentType,
        orderId,
        attempt: job.attempts,
        maxAttempts: job.maxAttempts,
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });

      throw error; // Re-throw to trigger retry logic
    }
  }

  /**
   * Generate receipt
   */
  private async generateReceipt(orderId: string, format: string, options?: any): Promise<DocumentGenerationJobResult> {
    const { OrderReceiptService } = await import('../../../../domains/orders/services/orderReceiptService');
    
    if (format === 'pdf') {
      const pdf = await OrderReceiptService.generatePDFReceipt(orderId);
      return {
        success: true,
        pdfBuffer: pdf,
      };
    } else {
      const html = await OrderReceiptService.generateHTMLReceipt(orderId);
      return {
        success: true,
        html,
      };
    }
  }

  /**
   * Generate invoice
   */
  private async generateInvoice(orderId: string, format: string, options?: any): Promise<DocumentGenerationJobResult> {
    const { OrderInvoiceService } = await import('../../../../domains/orders/services/orderInvoiceService');
    
    if (format === 'pdf') {
      const pdf = await OrderInvoiceService.generatePDFInvoice(orderId);
      return {
        success: true,
        pdfBuffer: pdf,
      };
    } else {
      const html = await OrderInvoiceService.generateHTMLInvoice(orderId);
      return {
        success: true,
        html,
      };
    }
  }

  /**
   * Generate packing list
   */
  private async generatePackingList(orderId: string, format: string, options?: any): Promise<DocumentGenerationJobResult> {
    const { OrderPackingListService } = await import('../../../../domains/orders/services/orderPackingListService');
    
    if (format === 'pdf') {
      const pdf = await OrderPackingListService.generatePDFPackingList(orderId);
      return {
        success: true,
        pdfBuffer: pdf,
      };
    } else {
      const html = await OrderPackingListService.generateHTMLPackingList(orderId);
      return {
        success: true,
        html,
      };
    }
  }

  /**
   * Generate shipping label
   */
  private async generateShippingLabel(orderId: string, format: string, options?: any): Promise<DocumentGenerationJobResult> {
    const { OrderShippingLabelService } = await import('../../../../domains/orders/services/orderShippingLabelService');
    
    // Shipping labels typically have their own format
    const label = await OrderShippingLabelService.generateLabel({
      orderId,
      ...options,
    });

    return {
      success: true,
      documentUrl: label.labelUrl,
    };
  }

  /**
   * Handle job timeout
   */
  async onTimeout(job: Job<DocumentGenerationJobData>): Promise<void> {
    logger.error('Document generation job timed out', {
      jobId: job.id,
      documentType: job.data.documentType,
      orderId: job.data.orderId,
      timeout: job.timeout,
    });
  }

  /**
   * Progress callback
   */
  onProgress?(job: Job<DocumentGenerationJobData>, progress: number): void {
    logger.debug('Document generation progress', {
      jobId: job.id,
      documentType: job.data.documentType,
      progress,
    });
  }
}

