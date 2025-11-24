import { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAdmin } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { parseQueryParams } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { OrderExportService, ExportFormat } from '../../../../../../../../../../server/src/domains/orders/services/orderExportService';
import { OrderQueryDTO } from '../../../../../../../../../../server/src/domains/orders/dto';

/**
 * GET /api/v1/admin/orders/export
 * Export orders to CSV or JSON (admin only)
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  await requireAdmin(request);
  const queryParams = parseQueryParams(request);
  
  const format = (queryParams.format as ExportFormat) || 'csv';

  if (!['csv', 'json'].includes(format)) {
    throw new BadRequestError('Invalid export format. Use "csv" or "json"');
  }

  const dto = new OrderQueryDTO();
  const filters = dto.validate(queryParams) as any;

  const exportData = await OrderExportService.exportOrders({
    format,
    filters,
    includeLineItems: queryParams.includeLineItems === 'true',
    includeNotes: queryParams.includeNotes === 'true',
    includeHistory: queryParams.includeHistory === 'true',
  });

  // Set appropriate headers and return response
  const headers = new Headers();
  if (format === 'csv') {
    headers.set('Content-Type', 'text/csv');
    headers.set('Content-Disposition', `attachment; filename="orders-${Date.now()}.csv"`);
  } else {
    headers.set('Content-Type', 'application/json');
    headers.set('Content-Disposition', `attachment; filename="orders-${Date.now()}.json"`);
  }

  return new NextResponse(exportData, { headers });
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

