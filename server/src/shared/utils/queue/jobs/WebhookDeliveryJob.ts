/**
 * Webhook Delivery Job
 * Job processor for asynchronous webhook delivery
 */

import { Job, QueueProcessor } from '../types';
import logger from '../../logger';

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

export class WebhookDeliveryJobProcessor implements QueueProcessor<WebhookDeliveryJobData> {
  async process(job: Job<WebhookDeliveryJobData>): Promise<WebhookDeliveryJobResult> {
    const { webhookUrl, event, payload, secret, headers = {} } = job.data;

    logger.info('Processing webhook delivery job', {
      jobId: job.id,
      webhookId: job.data.webhookId,
      event,
      url: webhookUrl,
    });

    const startTime = Date.now();

    try {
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

      const responseTime = Date.now() - startTime;

      if (!response.ok) {
        logger.warn('Webhook delivery failed', {
          jobId: job.id,
          webhookId: job.data.webhookId,
          url: webhookUrl,
          event,
          status: response.status,
          responseTime,
        });

        // Throw error to trigger retry logic for non-2xx responses
        throw new Error(`Webhook delivery failed with status ${response.status}`);
      }

      logger.info('Webhook delivery completed', {
        jobId: job.id,
        webhookId: job.data.webhookId,
        url: webhookUrl,
        event,
        status: response.status,
        responseTime,
      });

      return {
        success: true,
        statusCode: response.status,
        responseTime,
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;

      logger.error('Webhook delivery job failed', {
        jobId: job.id,
        webhookId: job.data.webhookId,
        url: webhookUrl,
        event,
        attempt: job.attempts,
        maxAttempts: job.maxAttempts,
        responseTime,
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });

      throw error; // Re-throw to trigger retry logic
    }
  }

  /**
   * Sign webhook payload using HMAC-SHA256
   */
  private signPayload(payload: any, secret: string): string {
    const crypto = require('crypto');
    const payloadString = JSON.stringify(payload);
    return crypto.createHmac('sha256', secret).update(payloadString).digest('hex');
  }

  /**
   * Handle job timeout
   */
  async onTimeout(job: Job<WebhookDeliveryJobData>): Promise<void> {
    logger.error('Webhook delivery job timed out', {
      jobId: job.id,
      webhookId: job.data.webhookId,
      url: job.data.webhookUrl,
      timeout: job.timeout,
    });
  }

  /**
   * Progress callback
   */
  onProgress?(job: Job<WebhookDeliveryJobData>, progress: number): void {
    logger.debug('Webhook delivery progress', {
      jobId: job.id,
      webhookId: job.data.webhookId,
      progress,
    });
  }
}

