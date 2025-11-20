/**
 * Order Receipt Controller
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { OrderReceiptService } from '../services/orderReceiptService';

export class OrderReceiptController {
  /**
   * GET /api/v1/orders/:id/receipt/html
   * Get HTML receipt
   */
  static getHTMLReceipt = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const html = await OrderReceiptService.generateHTMLReceipt(id);
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  });

  /**
   * GET /api/v1/orders/:id/receipt/pdf
   * Get PDF receipt
   */
  static getPDFReceipt = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const pdf = await OrderReceiptService.generatePDFReceipt(id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="receipt-${id}.pdf"`);
    res.send(pdf);
  });
}

