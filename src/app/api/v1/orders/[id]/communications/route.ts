import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { validateRequest } from '@/lib/api/validator';
import { z } from 'zod';
import { OrderCommunicationService, CreateCommunicationInput } from '../../../../../../../../../../server/src/domains/orders/services/orderCommunicationService';
import { apiRouteConfig } from '@/lib/api/route-config';

const createCommunicationSchema = z.object({
  communicationType: z.enum(['email', 'sms', 'phone', 'chat', 'note', 'system']),
  direction: z.enum(['inbound', 'outbound']),
  subject: z.string().max(500).optional(),
  content: z.string().min(1),
  fromEmail: z.string().email().optional(),
  toEmail: z.string().email().optional(),
  fromPhone: z.string().optional(),
  toPhone: z.string().optional(),
});

/**
 * POST /api/v1/orders/:id/communications
 * Create communication record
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

  const body = await request.json();
  const validated = validateRequest(body, createCommunicationSchema);
  
  const input: CreateCommunicationInput = {
    orderId: id,
    communicationType: validated.communicationType,
    direction: validated.direction,
    subject: validated.subject,
    content: validated.content,
    fromEmail: validated.fromEmail,
    toEmail: validated.toEmail,
    fromPhone: validated.fromPhone,
    toPhone: validated.toPhone,
    createdBy: user.id,
  };

  const communication = await OrderCommunicationService.createCommunication(input);
  return ApiResponseHelper.created(communication, 'Communication created successfully');
});

/**
 * GET /api/v1/orders/:id/communications
 * Get communications for an order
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

  const communications = await OrderCommunicationService.getCommunications(id);
  return ApiResponseHelper.success(communications, 'Communications retrieved successfully');
});

export const config = apiRouteConfig.dynamic;

