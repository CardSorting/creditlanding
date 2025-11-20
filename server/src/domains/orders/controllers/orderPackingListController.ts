/**
 * Order Packing List Controller
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { OrderPackingListService } from '../services/orderPackingListService';

export class OrderPackingListController {
  /**
   * GET /api/v1/orders/:id/packing-list/html
   * Get HTML packing list
   */
  static getHTMLPackingList = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const html = await OrderPackingListService.generateHTMLPackingList(id);
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  });

  /**
   * GET /api/v1/orders/:id/packing-list/pdf
   * Get packing list document (HTML format, can be printed to PDF)
   */
  static getPDFPackingList = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const htmlBuffer = await OrderPackingListService.generatePDFPackingList(id);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="packing-list-${id}.html"`);
    res.send(htmlBuffer);
  });
}

