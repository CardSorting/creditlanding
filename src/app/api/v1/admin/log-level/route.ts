import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { requireAdmin } from '@/lib/api/auth';
import { apiRouteConfig } from '@/lib/api/route-config';

/**
 * GET /api/v1/admin/log-level
 * Get current log level
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  await requireAdmin(request);
  
  const logLevel = process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug');
  const logFormat = process.env.LOG_FORMAT || (process.env.NODE_ENV === 'production' ? 'json' : 'simple');
  
  return ApiResponseHelper.success({
    level: logLevel,
    format: logFormat,
  }, 'Log level retrieved');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

