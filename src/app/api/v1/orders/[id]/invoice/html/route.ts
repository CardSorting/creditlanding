import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { OrderInvoiceService } from '../../../../../../../../../../../server/src/domains/orders/services/orderInvoiceService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/orders/:id/invoice/html
 * Get HTML invoice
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

  const html = await OrderInvoiceService.generateHTMLInvoice(id);
  
  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html',
    },
  });
});

// Route segment config
export const config = apiRouteConfig.dynamic;

