import { NextRequest, NextResponse } from 'next/server';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { OrderInvoiceService } from '../../../../../../../../../../../server/src/domains/orders/services/orderInvoiceService';
import { apiRouteConfig } from '@/lib/api/route-config';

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
  
  return new NextResponse(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="invoice-${id}.pdf"`,
    },
  });
});

// Route segment config
export const config = apiRouteConfig.dynamic;

