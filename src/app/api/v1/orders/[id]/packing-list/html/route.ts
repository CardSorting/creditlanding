import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { OrderPackingListService } from '@server/domains/orders/services/orderPackingListService';

/**
 * GET /api/v1/orders/:id/packing-list/html
 * Get HTML packing list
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

  const html = await OrderPackingListService.generateHTMLPackingList(id);
  
  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html',
    },
  });
});

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

