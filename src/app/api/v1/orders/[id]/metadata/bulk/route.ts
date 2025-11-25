import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { requireAuth } from '@/lib/server/api/auth';
import { BadRequestError } from '@/lib/server/api/error-handler';
import { validateRequest } from '@/lib/server/api/validator';
import { z } from 'zod';
import { OrderMetadataService } from '@server/domains/orders/services/orderMetadataService';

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

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

