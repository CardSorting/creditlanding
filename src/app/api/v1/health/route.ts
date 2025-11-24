import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { HealthService } from '@/services/health';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/health
 * Health check endpoint - liveness probe
 */
export const GET = withErrorHandler(async (_request: NextRequest) => {
  const health = await HealthService.getHealth();
  const statusCode = health.status === 'healthy' ? 200 : 503;
  return ApiResponseHelper.success(health, 'Health check passed', statusCode);
});

// Route segment config - health checks should be dynamic
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

