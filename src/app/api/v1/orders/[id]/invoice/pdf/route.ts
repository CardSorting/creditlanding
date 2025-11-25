import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { OrderInvoiceService } from '@server/domains/orders/services/orderInvoiceService';

/**
 * GET /api/v1/orders/:id/invoice/pdf
 * Get PDF invoice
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

  const pdf = await OrderInvoiceService.generatePDFInvoice(id);
  const pdfBytes = new Uint8Array(pdf);
  
  return new NextResponse(pdfBytes, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="invoice-${id}.pdf"`,
    },
  });
});

// Route segment config
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
