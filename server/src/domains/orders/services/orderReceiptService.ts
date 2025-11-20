/**
 * Order Receipt Service
 * Generates customer receipts with thank you notes
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, InternalServerError } from '../../../shared/errors';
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
        <h3>Thank You for Your Order, ${name}!</h3>
        <p>We are truly grateful that you chose us for your purchase. Your trust in our products and service means everything to us, and we're honored to be part of your journey.</p>
        <p>Our team has carefully prepared your order with attention to detail and care. We hope that when your items arrive, they bring you joy and exceed your expectations.</p>
        <p>Your satisfaction is our top priority. Should you have any questions, need assistance, or simply want to share your experience, our dedicated customer service team is here for you. We're always just a message away.</p>
        <p class="signature">With heartfelt appreciation,<br><strong>Your Customer Success Team</strong></p>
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
            <div class="receipt-subtitle">Your order confirmation and payment record</div>
            <div class="receipt-number">Receipt Number: ${receiptData.receiptNumber}</div>
            <div style="margin-top: 15px; color: #666;">
              <strong>Order Number:</strong> ${order.order_number || order.id.slice(0, 8)}<br>
              <strong>Order Date:</strong> ${receiptData.receiptDate.toLocaleDateString('en-US', { 
                month: 'long', 
                day: 'numeric', 
                year: 'numeric' 
              })}<br>
              <strong>Order Status:</strong> <span class="order-status status-${order.status}">${order.status}</span>
            </div>
          </div>

          <div class="receipt-info">
            <div class="receipt-section">
              <h3>Shipping Address</h3>
              <p><strong>${order.shipping_name}</strong></p>
              <p>${order.shipping_email}</p>
              <p>${order.shipping_address_line1}</p>
              ${order.shipping_address_line2 ? `<p>${order.shipping_address_line2}</p>` : ''}
              <p>${order.shipping_city}, ${order.shipping_state} ${order.shipping_postal_code}</p>
              <p>${order.shipping_country}</p>
              ${order.shipping_phone ? `<p><strong>Contact Phone:</strong> ${order.shipping_phone}</p>` : ''}
            </div>
            <div class="receipt-section">
              <h3>Order Summary</h3>
              <p><strong>Product:</strong> ${order.design_set_name || 'Custom Design Set'}</p>
              <p><strong>Style Variant:</strong> ${order.variant_type.charAt(0).toUpperCase() + order.variant_type.slice(1)}</p>
              <p><strong>Quantity Ordered:</strong> ${totalQuantity} ${totalQuantity === 1 ? 'item' : 'items'}</p>
              ${order.tracking_number ? `<p><strong>Tracking Number:</strong> <span style="font-family: monospace; font-weight: 600;">${order.tracking_number}</span></p>` : '<p><em>Tracking information will be provided once your order ships.</em></p>'}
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
                    <td><strong>${order.design_set_name || 'Custom Design Set'}</strong></td>
                    <td>${item.variant_type.charAt(0).toUpperCase() + item.variant_type.slice(1)} Style Variant</td>
                    <td class="text-center">${item.quantity}</td>
                    <td class="text-right">$${(item.unit_price || 0).toFixed(2)}</td>
                    <td class="text-right">$${(item.total_price || 0).toFixed(2)}</td>
                  </tr>
                `).join('')
                : `
                  <tr>
                    <td><strong>${order.design_set_name || 'Custom Design Set'}</strong></td>
                    <td>${order.variant_type.charAt(0).toUpperCase() + order.variant_type.slice(1)} Style Variant</td>
                    <td class="text-center">${order.quantity}</td>
                    <td class="text-right">$0.00</td>
                    <td class="text-right">$0.00</td>
                  </tr>
                `
              }
            </tbody>
            <tfoot>
              <tr>
                <td colspan="4" class="text-right"><strong>Subtotal:</strong></td>
                <td class="text-right"><strong>$${receiptData.subtotal.toFixed(2)}</strong></td>
              </tr>
              ${receiptData.discount > 0 ? `
                <tr>
                  <td colspan="4" class="text-right"><strong>Discount:</strong></td>
                  <td class="text-right"><strong>-$${receiptData.discount.toFixed(2)}</strong></td>
                </tr>
              ` : ''}
              <tr>
                <td colspan="4" class="text-right"><strong>Shipping:</strong></td>
                <td class="text-right"><strong>$${receiptData.shipping.toFixed(2)}</strong></td>
              </tr>
              <tr>
                <td colspan="4" class="text-right"><strong>Tax:</strong></td>
                <td class="text-right"><strong>$${receiptData.tax.toFixed(2)}</strong></td>
              </tr>
              <tr class="total-row">
                <td colspan="4" class="text-right"><strong>TOTAL:</strong></td>
                <td class="text-right"><strong>$${receiptData.total.toFixed(2)}</strong></td>
              </tr>
            </tfoot>
          </table>

          <div class="payment-info">
            <h4>💳 Payment & Fulfillment Details</h4>
            <p><strong>Payment Method:</strong> ${order.status === 'delivered' ? 'Payment Processed Successfully' : 'Payment Processing'}</p>
            <p><strong>Payment Status:</strong> ${order.status === 'delivered' ? '✓ Payment Confirmed' : '⏳ Awaiting Confirmation'}</p>
            ${order.tracking_number ? `
              <p><strong>Shipment Tracking:</strong> <span style="font-family: monospace; font-weight: 600;">${order.tracking_number}</span></p>
              <p style="margin-top: 10px; font-size: 13px; color: #666;"><em>You can track your shipment using the tracking number above. We'll send you updates as your order makes its way to you.</em></p>
            ` : `
              <p style="margin-top: 10px; font-size: 13px; color: #666;"><em>Your order is being prepared with care. You'll receive tracking information via email once your order ships.</em></p>
            `}
          </div>

          ${this.generateThankYouNote(order.shipping_name)}

          <div class="footer">
            <p><strong>Need Help or Have Questions?</strong></p>
            <p>Our customer service team is here to assist you. Reach out to us at ${order.shipping_email} or visit our support center for quick answers to common questions.</p>
            <p style="margin-top: 20px;"><strong>Important:</strong> Please keep this receipt for your records. This document serves as your official proof of purchase and may be required for returns, exchanges, or warranty claims.</p>
            <p style="margin-top: 15px; font-size: 11px; color: #999;">Receipt generated on ${receiptData.receiptDate.toLocaleString('en-US', { 
              month: 'long', 
              day: 'numeric', 
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })}</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate PDF receipt (placeholder - would integrate with PDF library)
   */
  static async generatePDFReceipt(orderId: string): Promise<Buffer> {
    const html = await this.generateHTMLReceipt(orderId);
    
    // In production, use a library like puppeteer or pdfkit
    logger.info('PDF receipt generation requested', { orderId });
    
    // TODO: Integrate with PDF generation library
    // const pdf = await pdfGenerator.generate(html);
    // return pdf;
    
    return Buffer.from(html);
  }
}

