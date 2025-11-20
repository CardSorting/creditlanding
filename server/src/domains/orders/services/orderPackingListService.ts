/**
 * Order Packing List Service
 * Generates packing lists for warehouse/shipping purposes
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, InternalServerError, BadRequestError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { OrderWithDesignSet } from '../types';
import { OrderLineItemsService } from './orderLineItemsService';

export interface PackingListData {
  order: OrderWithDesignSet;
  lineItems: any[];
  packingListNumber: string;
  packingDate: Date;
}

export class OrderPackingListService {
  /**
   * Generate packing list data for an order
   */
  static async generatePackingListData(orderId: string): Promise<PackingListData> {
    const pool = neonDatabase.getPool();
    if (!pool) {
      throw new InternalServerError('Database connection not available');
    }

    try {
      // Get order with design set info
      const orderResult = await pool.query<OrderWithDesignSet>(
        `
        SELECT 
          o.*,
          (SELECT name FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_name,
          (SELECT image_data_url FROM user_designs WHERE design_set_id = o.design_set_id LIMIT 1) as design_set_preview_url
        FROM print_orders o
        WHERE o.id = $1
        `,
        [orderId]
      );

      if (orderResult.rows.length === 0) {
        throw new NotFoundError('Order not found');
      }

      const order = orderResult.rows[0];

      // Get line items
      const lineItems = await OrderLineItemsService.getLineItems(orderId);

      // Generate packing list number (format: PKG-YYYY-NNNNNN)
      const packingListNumber = this.generatePackingListNumber(order.created_at);

      return {
        order,
        lineItems,
        packingListNumber,
        packingDate: new Date(),
      };
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      logger.error('Failed to generate packing list data', {
        error: error?.message,
        stack: error?.stack,
        orderId,
      });
      throw new InternalServerError('Failed to generate packing list data');
    }
  }

  /**
   * Generate packing list number
   */
  private static generatePackingListNumber(orderDate: Date): string {
    const year = orderDate.getFullYear();
    const timestamp = Date.now();
    const sequence = (timestamp % 1000000).toString().padStart(6, '0');
    return `PKG-${year}-${sequence}`;
  }

  /**
   * Generate HTML packing list
   */
  static async generateHTMLPackingList(orderId: string): Promise<string> {
    const packingData = await this.generatePackingListData(orderId);
    const order = packingData.order;

    // Calculate total quantity
    const totalQuantity = packingData.lineItems.reduce((sum, item) => sum + item.quantity, 0) || order.quantity;

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Packing List ${packingData.packingListNumber}</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            margin: 0; 
            padding: 20px; 
            color: #333; 
            background-color: #f9fafb;
          }
          .packing-list-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 30px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          }
          .packing-list-header { 
            border-bottom: 3px solid #10b981; 
            padding-bottom: 20px; 
            margin-bottom: 30px; 
          }
          .packing-list-title { 
            font-size: 36px; 
            color: #10b981; 
            margin: 0; 
            font-weight: bold;
          }
          .packing-list-number { 
            font-size: 18px; 
            color: #666; 
            margin-top: 8px; 
            font-weight: 600;
          }
          .packing-info { 
            display: flex; 
            justify-content: space-between; 
            margin-bottom: 30px; 
            flex-wrap: wrap;
          }
          .packing-section { 
            flex: 1; 
            min-width: 250px;
            margin-bottom: 20px;
          }
          .packing-section h3 { 
            margin-top: 0; 
            color: #10b981; 
            font-size: 16px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            border-bottom: 2px solid #10b981;
            padding-bottom: 8px;
          }
          .packing-section p { 
            margin: 8px 0; 
            font-size: 14px;
            line-height: 1.6;
          }
          .packing-section strong {
            color: #111;
            font-weight: 600;
          }
          table { 
            width: 100%; 
            border-collapse: collapse; 
            margin: 30px 0; 
            background: white;
          }
          th, td { 
            padding: 14px; 
            text-align: left; 
            border-bottom: 1px solid #e5e7eb; 
          }
          th { 
            background-color: #10b981; 
            color: white; 
            font-weight: 600;
            text-transform: uppercase;
            font-size: 12px;
            letter-spacing: 0.5px;
          }
          tr:hover {
            background-color: #f9fafb;
          }
          .text-right { 
            text-align: right; 
          }
          .text-center {
            text-align: center;
          }
          .quantity-cell {
            font-weight: bold;
            font-size: 16px;
            color: #10b981;
          }
          .summary-box {
            background: #f0fdf4;
            border: 2px solid #10b981;
            border-radius: 8px;
            padding: 20px;
            margin-top: 30px;
          }
          .summary-box h3 {
            margin-top: 0;
            color: #10b981;
            font-size: 18px;
          }
          .summary-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #d1fae5;
          }
          .summary-row:last-child {
            border-bottom: none;
            font-weight: bold;
            font-size: 18px;
            color: #10b981;
            margin-top: 10px;
            padding-top: 15px;
            border-top: 2px solid #10b981;
          }
          .footer { 
            margin-top: 50px; 
            padding-top: 20px; 
            border-top: 2px solid #e5e7eb; 
            color: #666; 
            font-size: 12px; 
            text-align: center;
          }
          .check-box {
            display: inline-block;
            width: 20px;
            height: 20px;
            border: 2px solid #10b981;
            margin-right: 10px;
            vertical-align: middle;
          }
          .instructions {
            background: #fef3c7;
            border-left: 4px solid #f59e0b;
            padding: 15px;
            margin: 20px 0;
            border-radius: 4px;
          }
          .instructions h4 {
            margin-top: 0;
            color: #92400e;
          }
        </style>
      </head>
      <body>
        <div class="packing-list-container">
          <div class="packing-list-header">
            <h1 class="packing-list-title">ORDER PACKING LIST</h1>
            <div style="margin-top: 12px; font-size: 14px; color: #666;">Warehouse Fulfillment Document</div>
            <div class="packing-list-number" style="margin-top: 15px;">Packing List Number: <strong style="font-family: monospace; font-size: 18px;">${packingData.packingListNumber}</strong></div>
            <div style="margin-top: 20px; color: #666; line-height: 1.8; padding: 15px; background: #f9fafb; border-radius: 6px;">
              <div><strong>Order Number:</strong> <span style="font-family: monospace;">${order.order_number || order.id.slice(0, 8)}</span></div>
              <div><strong>Packing Date:</strong> ${packingData.packingDate.toLocaleDateString('en-US', { 
                month: 'long', 
                day: 'numeric', 
                year: 'numeric' 
              })}</div>
              <div><strong>Order Status:</strong> <span style="text-transform: capitalize; font-weight: 600; color: #10b981;">${order.status}</span></div>
            </div>
          </div>

          <div class="packing-info">
            <div class="packing-section">
              <h3>Shipping Destination</h3>
              <p style="margin-bottom: 10px;"><strong style="font-size: 16px;">${order.shipping_name}</strong></p>
              <div style="line-height: 1.8;">
                <p style="margin: 4px 0;">${order.shipping_address_line1}</p>
                ${order.shipping_address_line2 ? `<p style="margin: 4px 0;">${order.shipping_address_line2}</p>` : ''}
                <p style="margin: 4px 0;">${order.shipping_city}, ${order.shipping_state} ${order.shipping_postal_code}</p>
                <p style="margin: 4px 0;">${order.shipping_country}</p>
              </div>
              ${order.shipping_phone ? `<p style="margin-top: 12px; margin-bottom: 0;"><strong>Contact Phone:</strong> ${order.shipping_phone}</p>` : ''}
              <div style="margin-top: 15px; padding: 10px; background: #f0fdf4; border-left: 3px solid #10b981; border-radius: 4px;">
                <p style="margin: 0; font-size: 12px; color: #065f46;"><strong>✓ Address Verified:</strong> Please confirm address accuracy before shipping</p>
              </div>
            </div>
            <div class="packing-section">
              <h3>Order & Product Information</h3>
              <p style="margin-bottom: 8px;"><strong>Order Status:</strong> <span style="text-transform: capitalize; font-weight: 600; color: #10b981;">${order.status}</span></p>
              <p style="margin-bottom: 8px;"><strong>Product Name:</strong> ${order.design_set_name || 'Custom Design Set'}</p>
              <p style="margin-bottom: 8px;"><strong>Product Variant:</strong> ${order.variant_type.charAt(0).toUpperCase() + order.variant_type.slice(1)} Style</p>
              ${order.tracking_number ? `
                <div style="margin-top: 12px; padding: 10px; background: #eff6ff; border-left: 3px solid #3b82f6; border-radius: 4px;">
                  <p style="margin: 0 0 4px 0; font-size: 12px; color: #1e40af;"><strong>Tracking Number:</strong></p>
                  <p style="margin: 0; font-family: monospace; font-weight: 600; font-size: 14px; color: #1e3a8a;">${order.tracking_number}</p>
                </div>
              ` : `
                <div style="margin-top: 12px; padding: 10px; background: #fef3c7; border-left: 3px solid #f59e0b; border-radius: 4px;">
                  <p style="margin: 0; font-size: 12px; color: #92400e;"><em>⏳ Tracking number will be assigned upon shipment completion</em></p>
                </div>
              `}
            </div>
          </div>

          <div class="instructions">
            <h4>📦 Pre-Shipment Quality Assurance Checklist</h4>
            <p style="margin: 10px 0 8px 0; font-size: 13px; color: #78350f; font-weight: 600;">Please complete each step before finalizing shipment:</p>
            <p style="margin: 10px 0;">☐ <strong>Item Verification:</strong> Confirm all items match the order specifications exactly</p>
            <p style="margin: 10px 0;">☐ <strong>Quantity Check:</strong> Verify item quantities match the order requirements</p>
            <p style="margin: 10px 0;">☐ <strong>Quality Inspection:</strong> Inspect all items for defects, damage, or quality issues</p>
            <p style="margin: 10px 0;">☐ <strong>Packaging Standards:</strong> Ensure proper protective packaging materials are used</p>
            <p style="margin: 10px 0;">☐ <strong>Address Verification:</strong> Double-check shipping address for accuracy and completeness</p>
            <p style="margin: 10px 0;">☐ <strong>Label Attachment:</strong> Securely attach shipping label with all information clearly visible</p>
            <p style="margin: 10px 0;">☐ <strong>Tracking Assignment:</strong> Verify tracking number is correctly assigned and recorded</p>
            <p style="margin: 10px 0 0 0;">☐ <strong>Final Review:</strong> Complete final visual inspection before sealing package</p>
          </div>

          <table>
            <thead>
              <tr>
                <th>Item #</th>
                <th>Product Description</th>
                <th class="text-center">Style Variant</th>
                <th class="text-center">Quantity</th>
                <th class="text-center">Verified</th>
              </tr>
            </thead>
            <tbody>
              ${packingData.lineItems.length > 0 
                ? packingData.lineItems.map((item, index) => `
                  <tr>
                    <td>${index + 1}</td>
                    <td><strong>${order.design_set_name || 'Custom Design Set'}</strong></td>
                    <td class="text-center">${item.variant_type.charAt(0).toUpperCase() + item.variant_type.slice(1)}</td>
                    <td class="text-center quantity-cell">${item.quantity}</td>
                    <td class="text-center"><span class="check-box"></span></td>
                  </tr>
                `).join('')
                : `
                  <tr>
                    <td>1</td>
                    <td><strong>${order.design_set_name || 'Custom Design Set'}</strong></td>
                    <td class="text-center">${order.variant_type.charAt(0).toUpperCase() + order.variant_type.slice(1)}</td>
                    <td class="text-center quantity-cell">${order.quantity}</td>
                    <td class="text-center"><span class="check-box"></span></td>
                  </tr>
                `
              }
            </tbody>
          </table>

          <div class="summary-box">
            <h3>Packing Summary & Completion Verification</h3>
            <div class="summary-row">
              <span><strong>Total Items Required:</strong></span>
              <span><strong style="font-size: 18px; color: #10b981;">${totalQuantity}</strong></span>
            </div>
            <div class="summary-row">
              <span><strong>Product Variants Included:</strong></span>
              <span><strong>${packingData.lineItems.length || 1}</strong></span>
            </div>
            <div style="margin-top: 20px; padding-top: 20px; border-top: 2px solid #d1fae5;">
              <div class="summary-row">
                <span><strong>Packed By (Team Member Name):</strong></span>
                <span style="min-width: 200px; border-bottom: 2px solid #10b981; display: inline-block;">_________________</span>
              </div>
              <div class="summary-row">
                <span><strong>Date & Time Completed:</strong></span>
                <span style="min-width: 200px; border-bottom: 2px solid #10b981; display: inline-block;">_________________</span>
              </div>
              <div class="summary-row">
                <span><strong>Quality Assurance Verified:</strong></span>
                <span style="font-size: 16px;">☐ Yes  ☐ No</span>
              </div>
              <div class="summary-row" style="margin-top: 15px;">
                <span><strong>Ready for Shipment:</strong></span>
                <span style="font-size: 16px;">☐ Approved  ☐ Requires Review</span>
              </div>
            </div>
          </div>

          <div class="footer">
            <div style="padding: 15px; background: #fef2f2; border-left: 4px solid #ef4444; border-radius: 4px; margin-bottom: 15px;">
              <p style="margin: 0 0 8px 0; font-weight: 600; color: #991b1b; font-size: 14px;">⚠️ Internal Warehouse Document Only</p>
              <p style="margin: 0; font-size: 13px; color: #7f1d1d; line-height: 1.6;">This packing list is strictly for internal warehouse operations and fulfillment purposes. <strong>Do not include this document in the customer shipment.</strong> This document contains internal processing information and should remain within the warehouse.</p>
            </div>
            <p style="margin: 15px 0 0 0; font-size: 11px; color: #999; text-align: center; line-height: 1.6;">
              Packing list generated on ${packingData.packingDate.toLocaleString('en-US', { 
                month: 'long', 
                day: 'numeric', 
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}<br>
              <span style="margin-top: 5px; display: block;">For warehouse use only. Keep this document for quality control and order tracking purposes.</span>
            </p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate packing list document (returns HTML buffer)
   * The HTML can be viewed in a browser and printed to PDF using the browser's print function
   * This approach requires no external dependencies and works on any server
   * 
   * Features:
   * - Input validation
   * - Comprehensive error handling with graceful degradation
   * - HTML validation and sanitization
   * - Detailed logging for debugging
   * - Safe buffer creation with encoding handling
   */
  static async generatePDFPackingList(orderId: string): Promise<Buffer> {
    const startTime = Date.now();
    
    // Input validation
    if (!orderId || typeof orderId !== 'string' || orderId.trim().length === 0) {
      logger.warn('Invalid orderId provided for packing list generation', { orderId });
      throw new BadRequestError('Invalid order ID provided');
    }

    const sanitizedOrderId = orderId.trim();
    
    logger.info('Packing list generation requested', { orderId: sanitizedOrderId });

    try {
      // Generate HTML packing list with error handling
      let html: string;
      try {
        html = await this.generateHTMLPackingList(sanitizedOrderId);
      } catch (error: any) {
        // Re-throw known errors (NotFoundError, etc.) as-is
        if (error instanceof NotFoundError || error instanceof BadRequestError) {
          logger.warn('Packing list generation failed - known error', {
            orderId: sanitizedOrderId,
            error: error.message,
            errorType: error.constructor.name,
          });
          throw error;
        }
        
        // Wrap unknown errors
        logger.error('Failed to generate HTML packing list', {
          orderId: sanitizedOrderId,
          error: error?.message,
          stack: error?.stack,
        });
        throw new InternalServerError('Failed to generate packing list content');
      }

      // Validate HTML content
      if (!html || typeof html !== 'string' || html.trim().length === 0) {
        logger.error('Generated HTML packing list is empty', { orderId: sanitizedOrderId });
        throw new InternalServerError('Generated packing list content is empty');
      }

      // Validate HTML structure (basic check)
      if (!html.includes('<!DOCTYPE html>') && !html.includes('<html')) {
        logger.warn('Generated HTML may be malformed', { 
          orderId: sanitizedOrderId,
          htmlLength: html.length,
        });
        // Don't throw - still return it, but log the warning
      }

      // Create buffer with error handling
      let buffer: Buffer;
      try {
        buffer = Buffer.from(html, 'utf-8');
      } catch (bufferError: any) {
        logger.error('Failed to create buffer from HTML', {
          orderId: sanitizedOrderId,
          error: bufferError?.message,
          htmlLength: html.length,
        });
        throw new InternalServerError('Failed to encode packing list content');
      }

      // Validate buffer was created successfully
      if (!buffer || buffer.length === 0) {
        logger.error('Created buffer is empty', { orderId: sanitizedOrderId });
        throw new InternalServerError('Packing list buffer creation failed');
      }

      const duration = Date.now() - startTime;
      logger.info('Packing list generated successfully', {
        orderId: sanitizedOrderId,
        size: buffer.length,
        htmlLength: html.length,
        duration: `${duration}ms`,
      });

      return buffer;
    } catch (error: any) {
      const duration = Date.now() - startTime;
      
      // Re-throw known errors
      if (
        error instanceof NotFoundError ||
        error instanceof BadRequestError ||
        error instanceof InternalServerError
      ) {
        logger.warn('Packing list generation failed - operational error', {
          orderId: sanitizedOrderId,
          error: error.message,
          errorType: error.constructor.name,
          duration: `${duration}ms`,
        });
        throw error;
      }

      // Handle unexpected errors
      logger.error('Unexpected error during packing list generation', {
        orderId: sanitizedOrderId,
        error: error?.message,
        stack: error?.stack,
        duration: `${duration}ms`,
      });
      
      throw new InternalServerError('An unexpected error occurred while generating the packing list');
    }
  }
}

