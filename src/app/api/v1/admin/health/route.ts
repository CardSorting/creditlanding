import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAdmin } from '@/lib/api/auth';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/admin/health
 * Admin health diagnostics
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  await requireAdmin(request);
  
  return ApiResponseHelper.success({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.API_VERSION || '1.0.0',
  }, 'Admin health check passed');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

