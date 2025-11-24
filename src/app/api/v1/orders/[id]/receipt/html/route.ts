import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { OrderReceiptService } from '../../../../../../../../../../../../server/src/domains/orders/services/orderReceiptService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/orders/:id/receipt/html
 * Get HTML receipt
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

  const html = await OrderReceiptService.generateHTMLReceipt(id);
  
  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html',
    },
  });
});

export const config = apiRouteConfig.dynamic;

