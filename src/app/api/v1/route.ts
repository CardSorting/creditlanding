import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';

const API_VERSION = 'v1';

/**
 * GET /api/v1
 * API information endpoint
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  return ApiResponseHelper.success({
    message: 'Welcome to GALX API',
    version: API_VERSION,
    endpoints: {
      health: '/api/v1/health',
      creators: '/api/v1/creators',
      designs: '/api/v1/designs',
      stats: '/api/v1/stats',
      testimonials: '/api/v1/testimonials',
      faq: '/api/v1/faq',
      pricing: '/api/v1/pricing',
      knowledgeBase: '/api/v1/knowledge-base',
      gemini: '/api/v1/gemini/generate-image',
      marketplace: '/api/v1/marketplace',
      drops: '/api/v1/drops',
      credits: '/api/v1/credits',
      orders: '/api/v1/orders',
      checkout: '/api/v1/checkout',
      addresses: '/api/v1/addresses',
      discounts: '/api/v1/discounts',
      carts: '/api/v1/carts',
    },
  });
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

