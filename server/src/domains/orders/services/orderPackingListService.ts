/**
 * Order Packing List Service
 * Generates packing lists for warehouse/shipping purposes
 */

import { neonDatabase } from '../../../infrastructure/database/neonDatabase';
import { NotFoundError, InternalServerError } from '../../../shared/errors';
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
            <div class="packing-list-number">Packing List Number: ${packingData.packingListNumber}</div>
            <div style="margin-top: 10px; color: #666;">
              <strong>Order Number:</strong> ${order.order_number || order.id.slice(0, 8)}<br>
              <strong>Packing Date:</strong> ${packingData.packingDate.toLocaleDateString('en-US', { 
                month: 'long', 
                day: 'numeric', 
                year: 'numeric' 
              })}
            </div>
          </div>

          <div class="packing-info">
            <div class="packing-section">
              <h3>Shipping Destination</h3>
              <p><strong>${order.shipping_name}</strong></p>
              <p>${order.shipping_address_line1}</p>
              ${order.shipping_address_line2 ? `<p>${order.shipping_address_line2}</p>` : ''}
              <p>${order.shipping_city}, ${order.shipping_state} ${order.shipping_postal_code}</p>
              <p>${order.shipping_country}</p>
              ${order.shipping_phone ? `<p><strong>Contact Phone:</strong> ${order.shipping_phone}</p>` : ''}
            </div>
            <div class="packing-section">
              <h3>Order Information</h3>
              <p><strong>Order Status:</strong> <span style="text-transform: capitalize;">${order.status}</span></p>
              ${order.tracking_number ? `<p><strong>Tracking Number:</strong> <span style="font-family: monospace;">${order.tracking_number}</span></p>` : '<p><em>Tracking number will be assigned upon shipment</em></p>'}
              <p><strong>Product:</strong> ${order.design_set_name || 'Custom Design Set'}</p>
              <p><strong>Style Variant:</strong> ${order.variant_type.charAt(0).toUpperCase() + order.variant_type.slice(1)}</p>
            </div>
          </div>

          <div class="instructions">
            <h4>📦 Quality Assurance Checklist</h4>
            <p style="margin: 8px 0;">☐ Verify all items match the order specifications</p>
            <p style="margin: 8px 0;">☐ Confirm item quantities are correct</p>
            <p style="margin: 8px 0;">☐ Inspect items for quality and condition</p>
            <p style="margin: 8px 0;">☐ Ensure proper protective packaging</p>
            <p style="margin: 8px 0;">☐ Verify shipping address accuracy</p>
            <p style="margin: 8px 0;">☐ Attach shipping label securely</p>
            <p style="margin: 8px 0;">☐ Double-check tracking number assignment</p>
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
            <h3>Packing Summary & Verification</h3>
            <div class="summary-row">
              <span>Total Items to Pack:</span>
              <span><strong>${totalQuantity}</strong></span>
            </div>
            <div class="summary-row">
              <span>Number of Variants:</span>
              <span><strong>${packingData.lineItems.length || 1}</strong></span>
            </div>
            <div class="summary-row">
              <span>Packed By (Name):</span>
              <span>_________________</span>
            </div>
            <div class="summary-row">
              <span>Date & Time Packed:</span>
              <span>_________________</span>
            </div>
            <div class="summary-row">
              <span>Quality Check Completed:</span>
              <span>☐ Yes  ☐ No</span>
            </div>
          </div>

          <div class="footer">
            <p><strong>⚠️ Internal Warehouse Document</strong></p>
            <p>This packing list is for warehouse operations only. Please do not include this document in the customer shipment.</p>
            <p style="margin-top: 10px; font-size: 11px; color: #999;">Document generated on ${packingData.packingDate.toLocaleString('en-US', { 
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
   * Generate PDF packing list (placeholder - would integrate with PDF library)
   */
  static async generatePDFPackingList(orderId: string): Promise<Buffer> {
    const html = await this.generateHTMLPackingList(orderId);
    
    // In production, use a library like puppeteer or pdfkit
    logger.info('PDF packing list generation requested', { orderId });
    
    // TODO: Integrate with PDF generation library
    // const pdf = await pdfGenerator.generate(html);
    // return pdf;
    
    return Buffer.from(html);
  }
}

