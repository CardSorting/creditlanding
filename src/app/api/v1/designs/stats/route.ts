import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/server/api/response';
import { withErrorHandler } from '@/lib/server/api/error-handler';
import { DesignService } from '@server/domains/designs/services/designService';

/**
 * GET /api/v1/designs/stats
 * Get gallery statistics
 */
export const GET = withErrorHandler(async (_request: NextRequest) => {
  const stats = DesignService.getStats();
  return ApiResponseHelper.success(stats, 'Design statistics retrieved successfully');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

