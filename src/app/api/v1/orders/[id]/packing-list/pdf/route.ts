import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { OrderPackingListService } from '../../../../../../../../../../../../server/src/domains/orders/services/orderPackingListService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/orders/:id/packing-list/pdf
 * Get packing list document (HTML format, can be printed to PDF)
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  await requireAuth(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Order ID is required');
  }

  const htmlBuffer = await OrderPackingListService.generatePDFPackingList(id);
  
  return new NextResponse(htmlBuffer, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Disposition': `attachment; filename="packing-list-${id}.html"`,
    },
  });
});

export const config = apiRouteConfig.dynamic;

