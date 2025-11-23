/**
 * Webhook Delivery Job
 * Job processor for asynchronous webhook delivery
 */

import { JobExecutionContext } from './BaseJobProcessor';
import { BaseJobProcessor } from './BaseJobProcessor';

export interface WebhookDeliveryJobData {
  webhookId: string;
  webhookUrl: string;
  event: string;
  payload: any;
  secret?: string;
  headers?: Record<string, string>;
}

export interface WebhookDeliveryJobResult {
  success: boolean;
  statusCode?: number;
  responseTime?: number;
}

export class WebhookDeliveryJobProcessor extends BaseJobProcessor<WebhookDeliveryJobData> {
  protected getJobName(): string {
    return 'webhook delivery';
  }

  protected getJobMetadata(job: any): Record<string, any> {
    return {
      webhookId: job.data.webhookId,
      event: job.data.event,
      url: job.data.webhookUrl,
    };
  }

  protected getResultMetadata(context: JobExecutionContext<WebhookDeliveryJobData>): Record<string, any> {
    return {
      webhookId: context.job.data.webhookId,
      statusCode: (context as any).result?.statusCode,
      responseTime: (context as any).result?.responseTime,
    };
  }

  protected async executeJob(context: JobExecutionContext<WebhookDeliveryJobData>): Promise<void> {
    const { job, startTime } = context;
    const { webhookUrl, event, payload, secret, headers = {} } = job.data;

    // Sign payload if secret is provided
    const signature = secret ? this.signPayload(payload, secret) : undefined;

    // Prepare headers
    const requestHeaders: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Webhook-Event': event,
      'X-Webhook-Id': job.data.webhookId,
      ...(signature && { 'X-Webhook-Signature': signature }),
      ...headers,
    };

    // Send webhook
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: requestHeaders,
      body: JSON.stringify({
        event,
        payload,
        timestamp: new Date().toISOString(),
      }),
    });

    const responseTime = this.calculateDuration(startTime);

    if (!response.ok) {
      throw new Error(`Webhook delivery failed with status ${response.status}`);
    }

    // Store result in context for logging
    (context as any).result = {
      success: true,
      statusCode: response.status,
      responseTime,
    };
  }

  /**
   * Sign webhook payload using HMAC-SHA256
   */
  private signPayload(payload: any, secret: string): string {
    const crypto = require('crypto');
    const payloadString = JSON.stringify(payload);
    return crypto.createHmac('sha256', secret).update(payloadString).digest('hex');
  }
}

