import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { OrderReceiptService } from '@server/domains/orders/services/orderReceiptService';

/**
 * GET /api/v1/orders/:id/receipt/pdf
 * Get receipt document (HTML format, can be printed to PDF)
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

  const htmlBuffer = await OrderReceiptService.generatePDFReceipt(id);
  const html = htmlBuffer.toString('utf-8');
  
  return new NextResponse(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Disposition': `attachment; filename="receipt-${id}.html"`,
    },
  });
});

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
