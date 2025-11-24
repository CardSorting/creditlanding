import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { validateRequest } from '@/lib/api/validator';
import { apiRouteConfig } from '@/lib/api/route-config';
import { z } from 'zod';
import { OrderService } from '../../../../../../../../../server/src/domains/orders/services/orderService';
import { OrderNotesService } from '../../../../../../../../../server/src/domains/orders/services/orderNotesService';

const createNoteSchema = z.object({
  content: z.string().min(1).max(5000),
  isInternal: z.boolean().optional(),
});

/**
 * POST /api/v1/orders/:id/notes
 * Add a note to an order
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const user = await requireAuth(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Order ID is required');
  }

  // Verify order exists and user has access
  const userId = user.role !== 'admin' ? user.id : undefined;
  await OrderService.getOrderById(id, userId);

  const body = await request.json();
  const validated = validateRequest(body, createNoteSchema);
  const noteType = user.role === 'admin' ? 'admin' : 'customer';

  const note = await OrderNotesService.createNote({
    orderId: id,
    userId: user.id,
    content: validated.content,
    noteType,
    isInternal: validated.isInternal || false,
  });

  return ApiResponseHelper.created(note, 'Order note added successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

