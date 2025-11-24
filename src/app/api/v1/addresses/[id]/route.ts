import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { BadRequestError } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { SavedAddressService } from '../../../../../../../../../server/src/domains/orders/services/savedAddressService';
import { validateRequest } from '@/lib/api/validator';
import { z } from 'zod';

const updateAddressSchema = z.object({
  label: z.string().max(100).optional(),
  name: z.string().min(1).max(255).optional(),
  email: z.string().email().max(255).optional(),
  addressLine1: z.string().min(1).max(255).optional(),
  addressLine2: z.string().max(255).optional(),
  city: z.string().min(1).max(100).optional(),
  state: z.string().min(1).max(100).optional(),
  postalCode: z.string().min(1).max(20).optional(),
  country: z.string().max(100).optional(),
  phone: z.string().max(20).optional(),
  isDefault: z.boolean().optional(),
}).partial();

/**
 * GET /api/v1/addresses/:id
 * Get a saved address by ID
 */
export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const user = await requireAuth(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Address ID is required');
  }

  const address = await SavedAddressService.getAddress(id, user.id);
  return ApiResponseHelper.success(address, 'Saved address retrieved successfully');
});

/**
 * PATCH /api/v1/addresses/:id
 * Update a saved address
 */
export const PATCH = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const user = await requireAuth(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Address ID is required');
  }

  const body = await request.json();
  const validated = validateRequest(body, updateAddressSchema);
  
  const address = await SavedAddressService.updateAddress(id, user.id, validated);
  return ApiResponseHelper.success(address, 'Saved address updated successfully');
});

/**
 * DELETE /api/v1/addresses/:id
 * Delete a saved address
 */
export const DELETE = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  const user = await requireAuth(request);
  const { id } = await params;
  
  if (!id) {
    throw new BadRequestError('Address ID is required');
  }

  await SavedAddressService.deleteAddress(id, user.id);
  return ApiResponseHelper.success({ success: true }, 'Saved address deleted successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

