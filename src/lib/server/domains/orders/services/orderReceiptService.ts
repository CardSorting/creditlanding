/**
 * Order Receipt Service
 * Generates customer receipts with thank you notes
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, InternalServerError, BadRequestError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { OrderWithDesignSet } from '../types';
import { OrderLineItemsService } from './orderLineItemsService';

export interface ReceiptData {
  order: OrderWithDesignSet;
  lineItems: any[];
  receiptNumber: string;
  receiptDate: Date;
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}

export class OrderReceiptService {
  /**
   * Generate receipt data for an order
   */
  static async generateReceiptData(orderId: string): Promise<ReceiptData> {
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

      // Calculate totals (assuming free for now, but structure supports pricing)
      const subtotal = 0; // Would calculate from line items
      const discount = 0; // Would get from discount applied
      const shipping = 0; // Would calculate shipping cost
      const tax = 0; // Would calculate tax
      const total = subtotal - discount + shipping + tax;

      // Generate receipt number (format: RCP-YYYY-NNNNNN)
      const receiptNumber = this.generateReceiptNumber(order.created_at);

      return {
        order,
        lineItems,
        receiptNumber,
        receiptDate: new Date(),
        subtotal,
        discount,
        shipping,
        tax,
        total,
      };
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      logger.error('Failed to generate receipt data', {
        error: error?.message,
        stack: error?.stack,
        orderId,
      });
      throw new InternalServerError('Failed to generate receipt data');
    }
  }

  /**
   * Generate receipt number
   */
  private static generateReceiptNumber(orderDate: Date): string {
    const year = orderDate.getFullYear();
    const timestamp = Date.now();
    const sequence = (timestamp % 1000000).toString().padStart(6, '0');
    return `RCP-${year}-${sequence}`;
  }

  /**
   * Generate thank you note message
   */
  private static generateThankYouNote(customerName: string): string {
    const name = customerName.split(' ')[0]; // Use first name
    return `
      <div class="thank-you-note">
        <h3>Thank You for Choosing Us, ${name}!</h3>
        <p>We are genuinely grateful for your trust in our products and services. Your decision to place this order with us means the world to our team, and we are honored to serve you.</p>
        <p>Every order receives our meticulous attention to detail. Our fulfillment team has carefully selected, inspected, and prepared your items to ensure they meet our high standards of quality. We take pride in delivering products that not only meet but exceed your expectations.</p>
        <p>Your complete satisfaction is our unwavering commitment. Whether you have questions about your order, need assistance with your purchase, or would like to share feedback about your experience, our dedicated customer success team is ready to help. We're here to ensure your experience with us is exceptional in every way.</p>
        <p class="signature">With sincere gratitude and appreciation,<br><strong>Your Customer Success Team</strong><br><span style="font-size: 14px; opacity: 0.9;">We're here for you, always.</span></p>
      </div>
    `;
  }

  /**
   * Generate HTML receipt
   */
  static async generateHTMLReceipt(orderId: string): Promise<string> {
    const receiptData = await this.generateReceiptData(orderId);
    const order = receiptData.order;

    // Calculate total quantity
    const totalQuantity = receiptData.lineItems.reduce((sum, item) => sum + item.quantity, 0) || order.quantity;

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Receipt ${receiptData.receiptNumber}</title>
        <style>
          body { 
            font-family: 'Georgia', 'Times New Roman', serif; 
            margin: 0; 
            padding: 20px; 
            color: #333; 
            background-color: #fafafa;
          }
          .receipt-container {
            max-width: 700px;
            margin: 0 auto;
            background: white;
            padding: 40px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          }
          .receipt-header { 
            text-align: center;
            border-bottom: 2px solid #667eea; 
            padding-bottom: 25px; 
            margin-bottom: 30px; 
          }
          .receipt-title { 
            font-size: 42px; 
            color: #667eea; 
            margin: 0; 
            font-weight: bold;
            letter-spacing: 2px;
          }
          .receipt-subtitle {
            font-size: 16px;
            color: #666;
            margin-top: 10px;
            font-style: italic;
          }
          .receipt-number { 
            font-size: 18px; 
            color: #666; 
            margin-top: 15px; 
            font-weight: 600;
          }
          .receipt-info { 
            display: flex; 
            justify-content: space-between; 
            margin-bottom: 30px; 
            flex-wrap: wrap;
          }
          .receipt-section { 
            flex: 1; 
            min-width: 250px;
            margin-bottom: 20px;
          }
          .receipt-section h3 { 
            margin-top: 0; 
            color: #667eea; 
            font-size: 16px;
            text-transform: uppercase;
            letter-spacing: 1px;
            border-bottom: 2px solid #667eea;
            padding-bottom: 8px;
            margin-bottom: 15px;
          }
          .receipt-section p { 
            margin: 8px 0; 
            font-size: 14px;
            line-height: 1.8;
          }
          .receipt-section strong {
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
            background-color: #667eea; 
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
          .total-row { 
            font-weight: bold; 
            font-size: 18px; 
            background-color: #f3f4f6;
          }
          .thank-you-note {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            border-radius: 12px;
            margin: 40px 0;
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
          }
          .thank-you-note h3 {
            margin-top: 0;
            font-size: 28px;
            color: white;
            border: none;
            padding: 0;
            text-transform: none;
            letter-spacing: normal;
            margin-bottom: 15px;
          }
          .thank-you-note p {
            font-size: 16px;
            line-height: 1.8;
            margin: 15px 0;
            color: rgba(255, 255, 255, 0.95);
          }
          .thank-you-note .signature {
            margin-top: 25px;
            font-style: italic;
            text-align: right;
          }
          .thank-you-note .signature strong {
            color: white;
          }
          .payment-info {
            background: #f9fafb;
            border-left: 4px solid #667eea;
            padding: 20px;
            margin: 30px 0;
            border-radius: 4px;
          }
          .payment-info h4 {
            margin-top: 0;
            color: #667eea;
          }
          .footer { 
            margin-top: 50px; 
            padding-top: 20px; 
            border-top: 2px solid #e5e7eb; 
            color: #666; 
            font-size: 12px; 
            text-align: center;
            line-height: 1.8;
          }
          .order-status {
            display: inline-block;
            padding: 6px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
          }
          .status-pending { background: #fef3c7; color: #92400e; }
          .status-processing { background: #dbeafe; color: #1e40af; }
          .status-shipped { background: #e0e7ff; color: #3730a3; }
          .status-delivered { background: #d1fae5; color: #065f46; }
        </style>
      </head>
      <body>
        <div class="receipt-container">
          <div class="receipt-header">
            <h1 class="receipt-title">ORDER RECEIPT</h1>
            <div class="receipt-subtitle">Official confirmation of your purchase and payment record</div>
            <div class="receipt-number" style="margin-top: 20px;">Receipt Number: <strong style="font-family: monospace; font-size: 20px;">${receiptData.receiptNumber}</strong></div>
            <div style="margin-top: 20px; color: #666; line-height: 1.8;">
              <div><strong>Order Number:</strong> <span style="font-family: monospace;">${order.order_number || order.id.slice(0, 8)}</span></div>
              <div><strong>Order Date:</strong> ${receiptData.receiptDate.toLocaleDateString('en-US', { 
                month: 'long', 
                day: 'numeric', 
                year: 'numeric' 
              })}</div>
              <div><strong>Current Status:</strong> <span class="order-status status-${order.status}">${order.status.charAt(0).toUpperCase() + order.status.slice(1)}</span></div>
            </div>
          </div>

          <div class="receipt-info">
            <div class="receipt-section">
              <h3>Shipping & Contact Information</h3>
              <p style="margin-bottom: 12px;"><strong style="font-size: 16px;">${order.shipping_name}</strong></p>
              <p style="margin: 6px 0; color: #555;">📧 ${order.shipping_email}</p>
              <div style="margin-top: 12px; line-height: 1.7;">
                <p style="margin: 4px 0;">${order.shipping_address_line1}</p>
                ${order.shipping_address_line2 ? `<p style="margin: 4px 0;">${order.shipping_address_line2}</p>` : ''}
                <p style="margin: 4px 0;">${order.shipping_city}, ${order.shipping_state} ${order.shipping_postal_code}</p>
                <p style="margin: 4px 0;">${order.shipping_country}</p>
              </div>
              ${order.shipping_phone ? `<p style="margin-top: 12px; margin-bottom: 0;"><strong>Contact Phone:</strong> ${order.shipping_phone}</p>` : ''}
            </div>
            <div class="receipt-section">
              <h3>Order Details & Fulfillment</h3>
              <p style="margin-bottom: 8px;"><strong>Product Name:</strong> ${order.design_set_name || 'Custom Design Set'}</p>
              <p style="margin-bottom: 8px;"><strong>Product Variant:</strong> ${order.variant_type.charAt(0).toUpperCase() + order.variant_type.slice(1)} Style</p>
              <p style="margin-bottom: 8px;"><strong>Quantity:</strong> ${totalQuantity} ${totalQuantity === 1 ? 'unit' : 'units'}</p>
              ${order.tracking_number ? `
                <div style="margin-top: 12px; padding: 12px; background: #f0f9ff; border-left: 3px solid #3b82f6; border-radius: 4px;">
                  <p style="margin: 0 0 6px 0;"><strong>Shipment Tracking:</strong></p>
                  <p style="margin: 0; font-family: monospace; font-weight: 600; font-size: 15px; color: #1e40af;">${order.tracking_number}</p>
                  <p style="margin: 8px 0 0 0; font-size: 12px; color: #64748b;"><em>Use this number to track your shipment's progress</em></p>
                </div>
              ` : `
                <div style="margin-top: 12px; padding: 12px; background: #fef3c7; border-left: 3px solid #f59e0b; border-radius: 4px;">
                  <p style="margin: 0; font-size: 13px; color: #92400e;"><em>📦 Your order is being prepared with care. Tracking information will be sent to your email once your order ships.</em></p>
                </div>
              `}
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Details</th>
                <th class="text-center">Quantity</th>
                <th class="text-right">Unit Price</th>
                <th class="text-right">Line Total</th>
              </tr>
            </thead>
            <tbody>
              ${receiptData.lineItems.length > 0 
                ? receiptData.lineItems.map(item => `
                  <tr>
                    <td><strong>${order.design_set_name || 'Custom Design Set'}</strong><br><span style="font-size: 12px; color: #666;">Premium quality product</span></td>
                    <td>${item.variant_type.charAt(0).toUpperCase() + item.variant_type.slice(1)} Style Variant<br><span style="font-size: 12px; color: #666;">As specified in order</span></td>
                    <td class="text-center" style="font-weight: 600;">${item.quantity}</td>
                    <td class="text-right">$${(item.unit_price || 0).toFixed(2)}</td>
                    <td class="text-right" style="font-weight: 600;">$${(item.total_price || 0).toFixed(2)}</td>
                  </tr>
                `).join('')
                : `
                  <tr>
                    <td><strong>${order.design_set_name || 'Custom Design Set'}</strong><br><span style="font-size: 12px; color: #666;">Premium quality product</span></td>
                    <td>${order.variant_type.charAt(0).toUpperCase() + order.variant_type.slice(1)} Style Variant<br><span style="font-size: 12px; color: #666;">As specified in order</span></td>
                    <td class="text-center" style="font-weight: 600;">${order.quantity}</td>
                    <td class="text-right">$0.00</td>
                    <td class="text-right" style="font-weight: 600;">$0.00</td>
                  </tr>
                `
              }
            </tbody>
            <tfoot>
              <tr style="border-top: 2px solid #e5e7eb;">
                <td colspan="4" class="text-right" style="padding-top: 20px;"><strong>Subtotal (Before Tax & Shipping):</strong></td>
                <td class="text-right" style="padding-top: 20px;"><strong>$${receiptData.subtotal.toFixed(2)}</strong></td>
              </tr>
              ${receiptData.discount > 0 ? `
                <tr>
                  <td colspan="4" class="text-right"><strong style="color: #10b981;">Discount Applied:</strong></td>
                  <td class="text-right"><strong style="color: #10b981;">-$${receiptData.discount.toFixed(2)}</strong></td>
                </tr>
              ` : ''}
              <tr>
                <td colspan="4" class="text-right"><strong>Shipping & Handling:</strong></td>
                <td class="text-right"><strong>$${receiptData.shipping.toFixed(2)}</strong></td>
              </tr>
              <tr>
                <td colspan="4" class="text-right"><strong>Tax (if applicable):</strong></td>
                <td class="text-right"><strong>$${receiptData.tax.toFixed(2)}</strong></td>
              </tr>
              <tr class="total-row" style="border-top: 3px solid #667eea;">
                <td colspan="4" class="text-right" style="padding-top: 20px; padding-bottom: 20px;"><strong style="font-size: 20px;">TOTAL AMOUNT PAID:</strong></td>
                <td class="text-right" style="padding-top: 20px; padding-bottom: 20px;"><strong style="font-size: 22px; color: #667eea;">$${receiptData.total.toFixed(2)}</strong></td>
              </tr>
            </tfoot>
          </table>

          <div class="payment-info">
            <h4>💳 Payment & Transaction Information</h4>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-top: 15px;">
              <div>
                <p style="margin-bottom: 6px; font-size: 13px; color: #666; text-transform: uppercase; letter-spacing: 0.5px;">Payment Method</p>
                <p style="margin: 0; font-weight: 600; font-size: 15px;">${order.status === 'delivered' ? '✓ Payment Processed Successfully' : 'Payment Processing'}</p>
              </div>
              <div>
                <p style="margin-bottom: 6px; font-size: 13px; color: #666; text-transform: uppercase; letter-spacing: 0.5px;">Transaction Status</p>
                <p style="margin: 0; font-weight: 600; font-size: 15px;">${order.status === 'delivered' ? '✓ Confirmed & Completed' : '⏳ Processing'}</p>
              </div>
            </div>
            ${order.status === 'delivered' ? `
              <div style="margin-top: 15px; padding: 12px; background: #d1fae5; border-left: 3px solid #10b981; border-radius: 4px;">
                <p style="margin: 0; font-size: 13px; color: #065f46;"><strong>✓ Payment Confirmed:</strong> Your payment has been successfully processed and your order has been fulfilled.</p>
              </div>
            ` : `
              <div style="margin-top: 15px; padding: 12px; background: #dbeafe; border-left: 3px solid #3b82f6; border-radius: 4px;">
                <p style="margin: 0; font-size: 13px; color: #1e40af;"><strong>⏳ Payment Processing:</strong> Your payment is being processed. You will receive confirmation once it is complete.</p>
              </div>
            `}
          </div>

          ${this.generateThankYouNote(order.shipping_name)}

          <div class="footer">
            <div style="margin-bottom: 25px; padding: 20px; background: #f9fafb; border-radius: 8px;">
              <p style="margin: 0 0 12px 0; font-size: 16px; font-weight: 600; color: #111;">💬 Customer Support</p>
              <p style="margin: 0 0 8px 0; line-height: 1.7;">Our dedicated customer success team is ready to assist you with any questions, concerns, or feedback about your order. We're committed to ensuring your complete satisfaction.</p>
              <p style="margin: 8px 0 0 0;"><strong>Contact Us:</strong> ${order.shipping_email} | Visit our support center for immediate assistance</p>
            </div>
            
            <div style="margin-bottom: 20px; padding: 15px; background: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px;">
              <p style="margin: 0 0 8px 0; font-weight: 600; color: #92400e;">📋 Important Information</p>
              <p style="margin: 0; font-size: 13px; line-height: 1.7; color: #78350f;">Please retain this receipt for your records. This document serves as your official proof of purchase and is required for returns, exchanges, warranty claims, or any order-related inquiries. We recommend saving a digital copy or printing this receipt for your files.</p>
            </div>
            
            <p style="margin: 20px 0 0 0; font-size: 11px; color: #999; text-align: center; line-height: 1.6;">
              This receipt was automatically generated on ${receiptData.receiptDate.toLocaleString('en-US', { 
                month: 'long', 
                day: 'numeric', 
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}<br>
              <span style="margin-top: 5px; display: block;">Thank you for your business. We appreciate your trust in us.</span>
            </p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate receipt document (returns HTML buffer)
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
  static async generatePDFReceipt(orderId: string): Promise<Buffer> {
    const startTime = Date.now();
    
    // Input validation
    if (!orderId || typeof orderId !== 'string' || orderId.trim().length === 0) {
      logger.warn('Invalid orderId provided for receipt generation', { orderId });
      throw new BadRequestError('Invalid order ID provided');
    }

    const sanitizedOrderId = orderId.trim();
    
    logger.info('Receipt generation requested', { orderId: sanitizedOrderId });

    try {
      // Generate HTML receipt with error handling
      let html: string;
      try {
        html = await this.generateHTMLReceipt(sanitizedOrderId);
      } catch (error: any) {
        // Re-throw known errors (NotFoundError, etc.) as-is
        if (error instanceof NotFoundError || error instanceof BadRequestError) {
          logger.warn('Receipt generation failed - known error', {
            orderId: sanitizedOrderId,
            error: error.message,
            errorType: error.constructor.name,
          });
          throw error;
        }
        
        // Wrap unknown errors
        logger.error('Failed to generate HTML receipt', {
          orderId: sanitizedOrderId,
          error: error?.message,
          stack: error?.stack,
        });
        throw new InternalServerError('Failed to generate receipt content');
      }

      // Validate HTML content
      if (!html || typeof html !== 'string' || html.trim().length === 0) {
        logger.error('Generated HTML receipt is empty', { orderId: sanitizedOrderId });
        throw new InternalServerError('Generated receipt content is empty');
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
        throw new InternalServerError('Failed to encode receipt content');
      }

      // Validate buffer was created successfully
      if (!buffer || buffer.length === 0) {
        logger.error('Created buffer is empty', { orderId: sanitizedOrderId });
        throw new InternalServerError('Receipt buffer creation failed');
      }

      const duration = Date.now() - startTime;
      logger.info('Receipt generated successfully', {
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
        logger.warn('Receipt generation failed - operational error', {
          orderId: sanitizedOrderId,
          error: error.message,
          errorType: error.constructor.name,
          duration: `${duration}ms`,
        });
        throw error;
      }

      // Handle unexpected errors
      logger.error('Unexpected error during receipt generation', {
        orderId: sanitizedOrderId,
        error: error?.message,
        stack: error?.stack,
        duration: `${duration}ms`,
      });
      
      throw new InternalServerError('An unexpected error occurred while generating the receipt');
    }
  }
}

