import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { validateRequest } from '@/lib/server/api/validator';
import { z } from 'zod';
import { OrderMetadataService, SetMetadataInput } from '@server/domains/orders/services/orderMetadataService';

const setMetadataSchema = z.object({
  key: z.string().min(1).max(255),
  value: z.string(),
});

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

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
