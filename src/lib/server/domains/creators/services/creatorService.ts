import { Creator, CreatorQuery, PaginationResult } from '../../../types';
import { creators, gallery } from '../../../../../data/landing';
import { parsePagination, paginate } from '../../../shared/utils/pagination';
import { PaginationQuery } from '../../../shared/types/common';

export class CreatorService {
  /**
   * Get all creators with filtering, sorting, and pagination
   */
  static getAll(query: CreatorQuery): PaginationResult<Creator> {
    const paginationQuery: PaginationQuery = {
      page: typeof query.page === 'number' ? String(query.page) : query.page,
      limit: typeof query.limit === 'number' ? String(query.limit) : query.limit,
    };
    const { page, limit } = parsePagination(paginationQuery);
    let filteredCreators = [...creators];

    // Filter by verified status
    if (query.verified === 'true') {
      filteredCreators = filteredCreators.filter((c) => c.verified);
    }

    // Search filter
    if (query.search) {
      const searchLower = query.search.toLowerCase();
      filteredCreators = filteredCreators.filter(
        (c) =>
          c.username.toLowerCase().includes(searchLower) ||
          c.fullName.toLowerCase().includes(searchLower) ||
          c.specialty.toLowerCase().includes(searchLower)
      );
    }

    // Sort
    if (query.sort === 'earnings') {
      filteredCreators.sort((a, b) => b.totalEarnings - a.totalEarnings);
    } else if (query.sort === 'designs') {
      filteredCreators.sort((a, b) => b.totalDesigns - a.totalDesigns);
    } else if (query.sort === 'sales') {
      filteredCreators.sort((a, b) => b.totalSales - a.totalSales);
    }

    return paginate(filteredCreators, { page, limit });
  }

  /**
   * Get top creators by earnings
   */
  static getTop(limit: number = 4): Creator[] {
    return [...creators]
      .sort((a, b) => b.totalEarnings - a.totalEarnings)
      .slice(0, limit);
  }

  /**
   * Get creator by username
   */
  static getByUsername(username: string): Creator | null {
    return creators.find((c) => c.username === username) || null;
  }

  /**
   * Get creator's designs
   */
  static getCreatorDesigns(username: string) {
    return gallery.filter((d) => d.creator === username);
  }

  /**
   * Calculate creator statistics
   */
  static calculateCreatorStats(username: string) {
    const creatorDesigns = gallery.filter((d) => d.creator === username);
    
    const totalEarnings = creatorDesigns.reduce(
      (sum, d) => sum + ((d.price || 0) * (d.sales || 0) * 0.7),
      0
    );
    
    const averagePrice =
      creatorDesigns.length > 0
        ? creatorDesigns.reduce((sum, d) => sum + (d.price || 0), 0) /
          creatorDesigns.length
        : 0;

    return {
      totalDesigns: creatorDesigns.length,
      totalSales: creators.find((c) => c.username === username)?.totalSales || 0,
      totalEarnings: Math.round(totalEarnings),
      averagePrice: Math.round(averagePrice * 100) / 100,
    };
  }
}

