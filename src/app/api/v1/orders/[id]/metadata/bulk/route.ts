import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { validateRequest } from '@/lib/api/validator';
import { z } from 'zod';
import { OrderMetadataService } from '../../../../../../../../../../../server/src/domains/orders/services/orderMetadataService';
import { apiRouteConfig } from '@/lib/api/route-config';

const setMultipleMetadataSchema = z.record(z.string());

/**
 * POST /api/v1/orders/:id/metadata/bulk
 * Set multiple metadata entries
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
  const validated = validateRequest(body, setMultipleMetadataSchema);
  
  const metadata = await OrderMetadataService.setMultipleMetadata(id, validated);
  return ApiResponseHelper.success(metadata, 'Metadata set successfully');
});

export const config = apiRouteConfig.dynamic;

