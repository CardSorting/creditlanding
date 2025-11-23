/**
 * Order Webhook Service
 * Manages webhooks for order events (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { DomainEventType } from '../../../shared/events/event-emitter';
import { domainEvents } from '../../../shared/events/event-emitter';

export type WebhookEvent = 
  | 'order.created'
  | 'order.updated'
  | 'order.status_changed'
  | 'order.shipped'
  | 'order.delivered'
  | 'order.cancelled'
  | 'order.fulfilled';

export interface Webhook {
  id: string;
  url: string;
  events: WebhookEvent[];
  secret?: string | null;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateWebhookInput {
  url: string;
  events: WebhookEvent[];
  secret?: string;
}

export interface UpdateWebhookInput {
  url?: string;
  events?: WebhookEvent[];
  secret?: string;
  isActive?: boolean;
}

export class OrderWebhookService {
  /**
   * Initialize webhooks table
   */
  static async initializeTable(): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      logger.warn('Database pool not available, skipping webhooks table initialization');
      return;
    }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS order_webhooks (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          url TEXT NOT NULL,
          events TEXT[] NOT NULL,
          secret VARCHAR(255),
          is_active BOOLEAN NOT NULL DEFAULT true,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_order_webhooks_is_active ON order_webhooks(is_active);
      `);
      logger.info('Order webhooks table initialized');
    } catch (error: any) {
      logger.error('Failed to initialize order_webhooks table', {
        error: error?.message,
        stack: error?.stack,
      });
    }
  }

  /**
   * Create a webhook
   */
  static async createWebhook(input: CreateWebhookInput): Promise<Webhook> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<Webhook>(
        `
        INSERT INTO order_webhooks (url, events, secret, is_active)
        VALUES ($1, $2, $3, true)
        RETURNING *
        `,
        [input.url, input.events, input.secret || null]
      );

      const webhook = result.rows[0];
      this.setupWebhookListeners(webhook);

      logger.info('Webhook created', { webhookId: webhook.id, url: input.url });
      return webhook;
    } catch (error: any) {
      logger.error('Failed to create webhook', {
        error: error?.message,
        stack: error?.stack,
        input,
      });
      throw new InternalServerError('Failed to create webhook');
    }
  }

  /**
   * Get all webhooks
   */
  static async getWebhooks(): Promise<Webhook[]> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      const result = await pool.query<Webhook>(
        `SELECT * FROM order_webhooks ORDER BY created_at DESC`
      );
      return result.rows;
    } catch (error: any) {
      logger.error('Failed to get webhooks', {
        error: error?.message,
        stack: error?.stack,
      });
      throw new InternalServerError('Failed to retrieve webhooks');
    }
  }

  /**
   * Update a webhook
   */
  static async updateWebhook(webhookId: string, input: UpdateWebhookInput): Promise<Webhook> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    const updates: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (input.url !== undefined) {
      updates.push(`url = $${paramIndex}`);
      params.push(input.url);
      paramIndex++;
    }

    if (input.events !== undefined) {
      updates.push(`events = $${paramIndex}`);
      params.push(input.events);
      paramIndex++;
    }

    if (input.secret !== undefined) {
      updates.push(`secret = $${paramIndex}`);
      params.push(input.secret || null);
      paramIndex++;
    }

    if (input.isActive !== undefined) {
      updates.push(`is_active = $${paramIndex}`);
      params.push(input.isActive);
      paramIndex++;
    }

    if (updates.length === 0) {
      const result = await pool.query<Webhook>(`SELECT * FROM order_webhooks WHERE id = $1`, [
        webhookId,
      ]);
      if (result.rows.length === 0) {
        throw new NotFoundError('Webhook not found');
      }
      return result.rows[0];
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    params.push(webhookId);

    try {
      const result = await pool.query<Webhook>(
        `
        UPDATE order_webhooks
        SET ${updates.join(', ')}
        WHERE id = $${paramIndex}
        RETURNING *
        `,
        params
      );

      if (result.rows.length === 0) {
        throw new NotFoundError('Webhook not found');
      }

      return result.rows[0];
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      logger.error('Failed to update webhook', {
        error: error?.message,
        stack: error?.stack,
        webhookId,
        input,
      });
      throw new InternalServerError('Failed to update webhook');
    }
  }

  /**
   * Delete a webhook
   */
  static async deleteWebhook(webhookId: string): Promise<void> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      await pool.query(`DELETE FROM order_webhooks WHERE id = $1`, [webhookId]);
      logger.info('Webhook deleted', { webhookId });
    } catch (error: any) {
      logger.error('Failed to delete webhook', {
        error: error?.message,
        stack: error?.stack,
        webhookId,
      });
      throw new InternalServerError('Failed to delete webhook');
    }
  }

  /**
   * Setup webhook listeners for domain events
   */
  private static setupWebhookListeners(webhook: Webhook): void {
    // Map webhook events to domain events
    const eventMap: Record<WebhookEvent, DomainEventType> = {
      'order.created': DomainEventType.ORDER_CREATED,
      'order.updated': DomainEventType.ORDER_UPDATED,
      'order.status_changed': DomainEventType.ORDER_STATUS_CHANGED,
      'order.shipped': DomainEventType.ORDER_SHIPPED,
      'order.delivered': DomainEventType.ORDER_DELIVERED,
      'order.cancelled': DomainEventType.ORDER_CANCELLED,
      'order.fulfilled': DomainEventType.ORDER_SHIPPED, // Use shipped as fulfilled
    };

    webhook.events.forEach((webhookEvent) => {
      const domainEvent = eventMap[webhookEvent];
      if (domainEvent) {
        domainEvents.on(domainEvent, async (event: any) => {
          if (webhook.is_active) {
            await this.sendWebhook(webhook, webhookEvent, event);
          }
        });
      }
    });
  }

  /**
   * Send webhook notification (queued)
   */
  private static async sendWebhook(
    webhook: Webhook,
    event: WebhookEvent,
    payload: any
  ): Promise<void> {
    try {
      // Queue webhook delivery for asynchronous processing
      const { QueueManager } = await import('../../../shared/utils/queue');
      const queue = QueueManager.getQueue<import('../../../shared/utils/queue/jobs/WebhookDeliveryJob').WebhookDeliveryJobData>('webhook-delivery');
      
      await queue.add('webhook-delivery', {
        webhookId: webhook.id,
        webhookUrl: webhook.url,
        event,
        payload,
        secret: webhook.secret || undefined,
      }, {
        maxAttempts: 3,
        retryDelay: 5000, // 5 seconds between retries
        retryBackoff: true,
        defaultTimeout: 30000, // 30 seconds timeout
        priority: 1, // Normal priority
        tags: ['webhook', `webhook-${webhook.id}`, event],
      });

      logger.debug('Webhook delivery queued', {
        webhookId: webhook.id,
        url: webhook.url,
        event,
      });
    } catch (error: any) {
      logger.error('Failed to queue webhook delivery', {
        error: error?.message,
        webhookId: webhook.id,
        url: webhook.url,
        event,
      });
    }
  }

  /**
   * Sign webhook payload (simple HMAC-like signing)
   */
  private static signPayload(payload: any, secret: string): string {
    // Simple signing - in production, use proper HMAC
    const crypto = require('crypto');
    const payloadString = JSON.stringify(payload);
    return crypto.createHmac('sha256', secret).update(payloadString).digest('hex');
  }

  /**
   * Initialize webhook listeners for all active webhooks
   */
  static async initializeWebhookListeners(): Promise<void> {
    try {
      const webhooks = await this.getWebhooks();
      webhooks.filter((w) => w.is_active).forEach((webhook) => {
        this.setupWebhookListeners(webhook);
      });
      logger.info('Webhook listeners initialized', { count: webhooks.length });
    } catch (error: any) {
      logger.warn('Failed to initialize webhook listeners', {
        error: error?.message,
      });
    }
  }
}

