import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { OrderReceiptService } from '@server/domains/orders/services/orderReceiptService';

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

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

