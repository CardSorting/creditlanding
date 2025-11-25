import { Request, Response } from 'express';
import { creators, gallery } from '../../../../../data/mockData';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';

export class StatsController {
  /**
   * GET /api/stats
   * Get platform-wide statistics
   */
  static getPlatformStats = asyncHandler(async (_req: Request, res: Response) => {
    const totalSales = gallery.reduce((sum: number, item: typeof gallery[0]) => sum + (item.sales || 0), 0);
    const totalRemixes = gallery.reduce((sum: number, item: typeof gallery[0]) => sum + (item.remixes || 0), 0);
    const totalEarnings = gallery.reduce(
      (sum: number, item: typeof gallery[0]) => sum + ((item.price || 0) * (item.sales || 0) * 0.7),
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

    ApiResponseHelper.success(res, stats, 'Platform statistics retrieved successfully');
  });
}

