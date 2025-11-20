/**
 * Order Invoice Controller
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { OrderInvoiceService } from '../services/orderInvoiceService';

export class OrderInvoiceController {
  /**
   * GET /api/v1/orders/:id/invoice/html
   * Get HTML invoice
   */
  static getHTMLInvoice = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const html = await OrderInvoiceService.generateHTMLInvoice(id);
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  });

  /**
   * GET /api/v1/orders/:id/invoice/pdf
   * Get PDF invoice
   */
  static getPDFInvoice = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const pdf = await OrderInvoiceService.generatePDFInvoice(id);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="invoice-${id}.pdf"`);
    res.send(pdf);
  });
}

