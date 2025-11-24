import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAuth } from '@/lib/api/auth';
import { apiRouteConfig } from '@/lib/api/route-config';
import { SavedAddressService } from '../../../../../../../../server/src/domains/orders/services/savedAddressService';
import { validateRequest } from '@/lib/api/validator';
import { z } from 'zod';

const createAddressSchema = z.object({
  label: z.string().max(100).optional(),
  name: z.string().min(1).max(255),
  email: z.string().email().max(255),
  addressLine1: z.string().min(1).max(255),
  addressLine2: z.string().max(255).optional(),
  city: z.string().min(1).max(100),
  state: z.string().min(1).max(100),
  postalCode: z.string().min(1).max(20),
  country: z.string().max(100).default('US'),
  phone: z.string().max(20).optional(),
  isDefault: z.boolean().optional(),
});

/**
 * GET /api/v1/addresses
 * Get all saved addresses for the current user
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const addresses = await SavedAddressService.getAddresses(user.id);
  return ApiResponseHelper.success(addresses, 'Saved addresses retrieved successfully');
});

/**
 * POST /api/v1/addresses
 * Create a new saved address
 */
export const POST = withErrorHandler(async (request: NextRequest) => {
  const user = await requireAuth(request);
  const body = await request.json();
  const validated = validateRequest(body, createAddressSchema);
  
  const address = await SavedAddressService.createAddress(user.id, validated);
  return ApiResponseHelper.created(address, 'Saved address created successfully');
});

// Route segment config for Next.js optimization
export const config = apiRouteConfig.dynamic;

