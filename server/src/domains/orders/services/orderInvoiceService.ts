/**
 * Order Invoice Service
 * Generates invoices and PDFs for orders (inspired by Shopify)
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, InternalServerError } from '../../../shared/errors';
import logger from '../../../shared/utils/logger';
import { PrintOrder, OrderWithDesignSet } from '../types';
import { OrderLineItemsService } from './orderLineItemsService';

export interface InvoiceData {
  order: OrderWithDesignSet;
  lineItems: any[];
  subtotal: number;
  discount: number;
  shipping: number;
  tax: number;
  total: number;
  invoiceNumber: string;
  invoiceDate: Date;
}

export class OrderInvoiceService {
  /**
   * Generate invoice data for an order
   */
  static async generateInvoiceData(orderId: string): Promise<InvoiceData> {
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

      // Generate invoice number (format: INV-YYYY-NNNNNN)
      const invoiceNumber = this.generateInvoiceNumber(order.created_at);

      return {
        order,
        lineItems,
        subtotal,
        discount,
        shipping,
        tax,
        total,
        invoiceNumber,
        invoiceDate: new Date(),
      };
    } catch (error: any) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      logger.error('Failed to generate invoice data', {
        error: error?.message,
        stack: error?.stack,
        orderId,
      });
      throw new InternalServerError('Failed to generate invoice data');
    }
  }

  /**
   * Generate invoice number
   */
  private static generateInvoiceNumber(orderDate: Date): string {
    const year = orderDate.getFullYear();
    const timestamp = Date.now();
    const sequence = (timestamp % 1000000).toString().padStart(6, '0');
    return `INV-${year}-${sequence}`;
  }

  /**
   * Generate HTML invoice
   */
  static async generateHTMLInvoice(orderId: string): Promise<string> {
    const invoiceData = await this.generateInvoiceData(orderId);
    const order = invoiceData.order;

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Invoice ${invoiceData.invoiceNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 0; padding: 20px; color: #333; }
          .invoice-header { border-bottom: 2px solid #667eea; padding-bottom: 20px; margin-bottom: 30px; }
          .invoice-title { font-size: 32px; color: #667eea; margin: 0; }
          .invoice-number { font-size: 18px; color: #666; margin-top: 5px; }
          .invoice-info { display: flex; justify-content: space-between; margin-bottom: 30px; }
          .invoice-section { flex: 1; }
          .invoice-section h3 { margin-top: 0; color: #667eea; }
          .invoice-section p { margin: 5px 0; }
          table { width: 100%; border-collapse: collapse; margin: 30px 0; }
          th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
          th { background-color: #667eea; color: white; }
          .text-right { text-align: right; }
          .total-row { font-weight: bold; font-size: 18px; }
          .footer { margin-top: 50px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="invoice-header">
          <h1 class="invoice-title">INVOICE</h1>
          <div class="invoice-number">Invoice #${invoiceData.invoiceNumber}</div>
          <div>Order #${order.order_number || order.id.slice(0, 8)}</div>
          <div>Date: ${invoiceData.invoiceDate.toLocaleDateString()}</div>
        </div>

        <div class="invoice-info">
          <div class="invoice-section">
            <h3>Bill To:</h3>
            <p><strong>${order.shipping_name}</strong></p>
            <p>${order.shipping_email}</p>
            <p>${order.shipping_address_line1}</p>
            ${order.shipping_address_line2 ? `<p>${order.shipping_address_line2}</p>` : ''}
            <p>${order.shipping_city}, ${order.shipping_state} ${order.shipping_postal_code}</p>
            <p>${order.shipping_country}</p>
            ${order.shipping_phone ? `<p>Phone: ${order.shipping_phone}</p>` : ''}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Description</th>
              <th class="text-right">Quantity</th>
              <th class="text-right">Price</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${invoiceData.lineItems.map(item => `
              <tr>
                <td>${order.design_set_name || 'Design Set'}</td>
                <td>Variant: ${item.variant_type}</td>
                <td class="text-right">${item.quantity}</td>
                <td class="text-right">$${item.unit_price || 0}</td>
                <td class="text-right">$${item.total_price || 0}</td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="4" class="text-right">Subtotal:</td>
              <td class="text-right">$${invoiceData.subtotal.toFixed(2)}</td>
            </tr>
            ${invoiceData.discount > 0 ? `
              <tr>
                <td colspan="4" class="text-right">Discount:</td>
                <td class="text-right">-$${invoiceData.discount.toFixed(2)}</td>
              </tr>
            ` : ''}
            <tr>
              <td colspan="4" class="text-right">Shipping:</td>
              <td class="text-right">$${invoiceData.shipping.toFixed(2)}</td>
            </tr>
            <tr>
              <td colspan="4" class="text-right">Tax:</td>
              <td class="text-right">$${invoiceData.tax.toFixed(2)}</td>
            </tr>
            <tr class="total-row">
              <td colspan="4" class="text-right">Total:</td>
              <td class="text-right">$${invoiceData.total.toFixed(2)}</td>
            </tr>
          </tfoot>
        </table>

        <div class="footer">
          <p>Thank you for your business!</p>
          <p>This is an automated invoice generated on ${invoiceData.invoiceDate.toLocaleString()}</p>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate PDF invoice (placeholder - would integrate with PDF library)
   */
  static async generatePDFInvoice(orderId: string): Promise<Buffer> {
    const html = await this.generateHTMLInvoice(orderId);
    
    // In production, use a library like puppeteer or pdfkit
    // For now, return HTML as buffer (would be converted to PDF)
    logger.info('PDF invoice generation requested', { orderId });
    
    // TODO: Integrate with PDF generation library
    // const pdf = await pdfGenerator.generate(html);
    // return pdf;
    
    return Buffer.from(html);
  }
}

