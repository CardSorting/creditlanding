/**
 * Document Generation Job
 * Job processor for asynchronous document generation (PDFs, receipts, invoices, etc.)
 */

import { JobExecutionContext } from './BaseJobProcessor';
import { BaseJobProcessor } from './BaseJobProcessor';
import { executeWithErrorHandling } from './utils/JobProcessorHelpers';
import { ServiceNames } from './services/ServiceLocator';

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

export class DocumentGenerationJobProcessor extends BaseJobProcessor<DocumentGenerationJobData> {
  protected getJobName(): string {
    return 'document generation';
  }

  protected getJobMetadata(job: any): Record<string, any> {
    return {
      documentType: job.data.documentType,
      orderId: job.data.orderId,
      format: job.data.format || 'html',
    };
  }

  protected getResultMetadata(context: JobExecutionContext<DocumentGenerationJobData>): Record<string, any> {
    const result = (context as any).result;
    return {
      documentType: context.job.data.documentType,
      orderId: context.job.data.orderId,
      success: result?.success,
      hasDocumentUrl: Boolean(result?.documentUrl),
    };
  }

  protected async executeJob(context: JobExecutionContext<DocumentGenerationJobData>): Promise<void> {
    const { job } = context;
    const { documentType, orderId, format = 'html', options } = job.data;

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
      await executeWithErrorHandling(
        async () => {
          const BackblazeService = this.getService<{ uploadImageFromDataUrl: (dataUrl: string, options?: any) => Promise<{ url: string }> }>(ServiceNames.BACKBLAZE_SERVICE);
          const htmlDataUrl = `data:text/html;base64,${Buffer.from(result.html!).toString('base64')}`;
          const uploadResult = await BackblazeService.uploadImageFromDataUrl(htmlDataUrl, {
            userId: options?.userId,
          });
          result.documentUrl = uploadResult.url;
        },
        job.id,
        'document storage',
        { throwOnError: false } // Don't fail the job if storage fails
      );
    }

    // Store result in context for logging
    (context as any).result = result;
  }

  /**
   * Generate receipt
   */
  private async generateReceipt(orderId: string, format: string, options?: any): Promise<DocumentGenerationJobResult> {
    const OrderReceiptService = this.getService<{ generatePDFReceipt: (id: string) => Promise<Buffer>; generateHTMLReceipt: (id: string) => Promise<string> }>(ServiceNames.ORDER_RECEIPT_SERVICE);
    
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
    const OrderInvoiceService = this.getService<{ generatePDFInvoice: (id: string) => Promise<Buffer>; generateHTMLInvoice: (id: string) => Promise<string> }>(ServiceNames.ORDER_INVOICE_SERVICE);
    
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
    const OrderPackingListService = this.getService<{ generatePDFPackingList: (id: string) => Promise<Buffer>; generateHTMLPackingList: (id: string) => Promise<string> }>(ServiceNames.ORDER_PACKING_LIST_SERVICE);
    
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
    const OrderShippingLabelService = this.getService<{ generateLabel: (input: any) => Promise<{ labelUrl?: string }> }>(ServiceNames.ORDER_SHIPPING_LABEL_SERVICE);
    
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

}

