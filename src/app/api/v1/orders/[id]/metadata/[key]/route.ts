import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { OrderMetadataService } from '../../../../../../../../../../../server/src/domains/orders/services/orderMetadataService';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/orders/:id/metadata/:key
 * Get specific metadata key
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string; key: string }> }
) => {
  await requireAuth(request);
  const { id, key } = await params;
  
  if (!id || !key) {
    throw new BadRequestError('Order ID and metadata key are required');
  }

  const value = await OrderMetadataService.getMetadataKey(id, key);
  return ApiResponseHelper.success({ key, value }, 'Metadata key retrieved successfully');
});

/**
 * DELETE /api/v1/orders/:id/metadata/:key
 * Delete metadata key
 */
export const DELETE = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string; key: string }> }
) => {
  await requireAuth(request);
  const { id, key } = await params;
  
  if (!id || !key) {
    throw new BadRequestError('Order ID and metadata key are required');
  }

  await OrderMetadataService.deleteMetadata(id, key);
  return ApiResponseHelper.success({ success: true }, 'Metadata deleted successfully');
});

export const config = apiRouteConfig.dynamic;

