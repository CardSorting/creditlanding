import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { validateRequest } from '@/lib/api/validator';
import { z } from 'zod';
import { OrderMetadataService, SetMetadataInput } from '../../../../../../../../../../server/src/domains/orders/services/orderMetadataService';
import { apiRouteConfig } from '@/lib/api/route-config';

const setMetadataSchema = z.object({
  key: z.string().min(1).max(255),
  value: z.string(),
});

const setMultipleMetadataSchema = z.record(z.string());

/**
 * POST /api/v1/orders/:id/metadata
 * Set metadata for an order
 */
export const POST = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  await requireAuth(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Order ID is required');
  }

  const body = await request.json();
  const validated = validateRequest(body, setMetadataSchema);
  
  const input: SetMetadataInput = {
    key: validated.key,
    value: validated.value,
  };

  const metadata = await OrderMetadataService.setMetadata(id, input);
  return ApiResponseHelper.created(metadata, 'Metadata set successfully');
});

/**
 * GET /api/v1/orders/:id/metadata
 * Get all metadata for an order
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

  const metadata = await OrderMetadataService.getMetadata(id);
  return ApiResponseHelper.success(metadata, 'Metadata retrieved successfully');
});

export const config = apiRouteConfig.dynamic;

