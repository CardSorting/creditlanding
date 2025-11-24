import { SkinDesign, DesignQuery, PaginationResult } from '../../../types';
import { gallery } from '../../../../../data/landing';
import { parsePagination, paginate } from '../../../shared/utils/pagination';
import { PaginationQuery } from '../../../shared/types/common';

export class DesignService {
  /**
   * Get all designs with filtering, sorting, and pagination
   */
  static getAll(query: DesignQuery): PaginationResult<SkinDesign> & {
    stats: {
      totalDesigns: number;
      totalSales: number;
      totalRemixes: number;
      totalEarnings: number;
    };
  } {
    const paginationQuery: PaginationQuery = {
      page: typeof query.page === 'number' ? String(query.page) : query.page,
      limit: typeof query.limit === 'number' ? String(query.limit) : query.limit,
    };
    const { page, limit } = parsePagination(paginationQuery);
    let filteredDesigns = [...gallery];

    // Filters
    if (query.category) {
      filteredDesigns = filteredDesigns.filter((d) => d.category === query.category);
    }
    if (query.featured === 'true') {
      filteredDesigns = filteredDesigns.filter((d) => d.featured);
    }
    if (query.trending === 'true') {
      filteredDesigns = filteredDesigns.filter((d) => d.trending);
    }
    if (query.creator) {
      filteredDesigns = filteredDesigns.filter((d) => d.creator === query.creator);
    }
    if (query.search) {
      const searchLower = query.search.toLowerCase();
      filteredDesigns = filteredDesigns.filter(
        (d) =>
          d.name.toLowerCase().includes(searchLower) ||
          d.mood.toLowerCase().includes(searchLower) ||
          (d.description && d.description.toLowerCase().includes(searchLower))
      );
    }

    // Sort
    if (query.sort === 'popular') {
      filteredDesigns.sort((a, b) => b.likes - a.likes);
    } else if (query.sort === 'sales') {
      filteredDesigns.sort((a, b) => (b.sales || 0) - (a.sales || 0));
    } else if (query.sort === 'price') {
      filteredDesigns.sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (query.sort === 'recent') {
      // Sort by ID (would be by date in real implementation)
      filteredDesigns.sort((a, b) => parseInt(b.id) - parseInt(a.id));
    }

    const paginated = paginate(filteredDesigns, { page, limit });

    // Calculate stats
    const totalSales = filteredDesigns.reduce((sum, item) => sum + (item.sales || 0), 0);
    const totalRemixes = filteredDesigns.reduce((sum, item) => sum + (item.remixes || 0), 0);
    const totalEarnings = filteredDesigns.reduce(
      (sum, item) => sum + ((item.price || 0) * (item.sales || 0) * 0.7),
      0
    );

    return {
      ...paginated,
      stats: {
        totalDesigns: filteredDesigns.length,
        totalSales,
        totalRemixes,
        totalEarnings: Math.round(totalEarnings),
      },
    };
  }

  /**
   * Get design by ID
   */
  static getById(id: string): SkinDesign | null {
    return gallery.find((d) => d.id === id) || null;
  }

  /**
   * Get related designs
   */
  static getRelated(design: SkinDesign, limit: number = 4): SkinDesign[] {
    return gallery
      .filter(
        (d) =>
          d.id !== design.id &&
          (d.category === design.category || d.creator === design.creator)
      )
      .slice(0, limit);
  }

  /**
   * Calculate gallery statistics
   */
  static getStats() {
    const totalSales = gallery.reduce((sum, item) => sum + (item.sales || 0), 0);
    const totalRemixes = gallery.reduce((sum, item) => sum + (item.remixes || 0), 0);
    const totalEarnings = gallery.reduce(
      (sum, item) => sum + ((item.price || 0) * (item.sales || 0) * 0.7),
      0
    );

    return {
      totalDesigns: gallery.length,
      totalSales,
      totalRemixes,
      totalEarnings: Math.round(totalEarnings),
      vinylTypes: 12,
    };
  }
}

