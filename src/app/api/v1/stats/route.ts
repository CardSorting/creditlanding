import { NextRequest } from 'next/server';
import { ApiResponseHelper } from '@/lib/api/response';
import { withErrorHandler } from '@/lib/api/error-handler';
import { apiRouteConfig } from '@/lib/api/route-config';
import { creators, gallery } from '@/data/landing';

/**
 * GET /api/v1/stats
 * Get platform-wide statistics
 */
export const GET = withErrorHandler(async (request: NextRequest) => {
  const totalSales = gallery.reduce((sum, item) => sum + (item.sales || 0), 0);
  const totalRemixes = gallery.reduce((sum, item) => sum + (item.remixes || 0), 0);
  const totalEarnings = gallery.reduce(
    (sum, item) => sum + ((item.price || 0) * (item.sales || 0) * 0.7),
    0
  );

  const stats = {
    activeCreators: creators.length,
    totalDesigns: gallery.length,
    totalSales,
    totalRemixes,
    totalEarnings: Math.round(totalEarnings),
    satisfactionRate: 98,
    vinylTypes: 12,
  };

  return ApiResponseHelper.success(stats, 'Platform statistics retrieved successfully');
});

// Route segment config for Next.js optimization
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

