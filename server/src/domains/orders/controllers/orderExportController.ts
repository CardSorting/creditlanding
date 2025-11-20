/**
 * Order Export Controller
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { OrderExportService, ExportFormat } from '../services/orderExportService';
import { OrderQueryDTO } from '../dto';
import { BadRequestError } from '../../../shared/errors';

export class OrderExportController {
  /**
   * GET /api/v1/admin/orders/export
   * Export orders (admin only)
   */
  static exportOrders = asyncHandler(async (req: Request, res: Response) => {
    const format = (req.query.format as ExportFormat) || 'csv';

    if (!['csv', 'json'].includes(format)) {
      throw new BadRequestError('Invalid export format. Use "csv" or "json"');
    }

    const dto = new OrderQueryDTO();
    const filters = dto.validate(req.query) as any;

    const exportData = await OrderExportService.exportOrders({
      format,
      filters,
      includeLineItems: req.query.includeLineItems === 'true',
      includeNotes: req.query.includeNotes === 'true',
      includeHistory: req.query.includeHistory === 'true',
    });

    // Set appropriate headers
    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="orders-${Date.now()}.csv"`);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="orders-${Date.now()}.json"`);
    }

    res.send(exportData);
  });
}

