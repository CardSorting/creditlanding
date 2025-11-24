import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { HealthService } from '@/services/health';

/**
 * GET /api/v1/health/ready
 * Readiness probe - detailed check including database connectivity
 */
export const GET = withErrorHandler(async (_request: NextRequest) => {
  const health = await HealthService.getDetailedHealth();
  const statusCode = health.status === 'healthy' ? 200 : health.status === 'degraded' ? 200 : 503;
  return ApiResponseHelper.success(health, 'Readiness check completed', statusCode);
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

