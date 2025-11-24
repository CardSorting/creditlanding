/**
 * Recommendation Controller
 * 
 * Handles HTTP requests for marketplace recommendations
 */

import { Request, Response } from 'express';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { UnauthorizedError } from '../../../shared/errors';
import { ModernMarketplace } from '../modern';

/**
 * Controller for recommendation operations
 */
export class RecommendationController {
  /**
   * GET /api/v1/marketplace/recommendations
   * Get personalized recommendations for the authenticated user
   */
  static getRecommendations = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required for recommendations');
    }

    const { listingId, limit = '10', type = 'hybrid' } = req.query;
    const userId = req.user.id;
    const limitNum = Math.min(parseInt(limit as string, 10) || 10, 50);

    let recommendations;
    switch (type) {
      case 'collaborative':
        recommendations = await ModernMarketplace.recommendations.getCollaborativeRecommendations(
          userId,
          limitNum
        );
        break;
      case 'trending':
        recommendations = await ModernMarketplace.recommendations.getTrendingListings(limitNum);
        break;
      case 'personalized': {
        const { tags, minPrice, maxPrice, sellers } = req.query;
        recommendations = await ModernMarketplace.recommendations.getPersonalizedRecommendations(
          userId,
          {
            tags: tags ? (Array.isArray(tags) ? tags as string[] : [tags as string]) : undefined,
            priceRange: minPrice || maxPrice
              ? {
                  min: minPrice ? parseInt(minPrice as string, 10) : 0,
                  max: maxPrice ? parseInt(maxPrice as string, 10) : Infinity,
                }
              : undefined,
            sellers: sellers
              ? (Array.isArray(sellers) ? sellers as string[] : [sellers as string])
              : undefined,
          },
          limitNum
        );
        break;
      }
      case 'hybrid':
      default:
        recommendations = await ModernMarketplace.recommendations.getHybridRecommendations(
          userId,
          listingId as string | undefined,
          limitNum
        );
        break;
    }

    ApiResponseHelper.success(res, {
      recommendations,
      type,
      count: recommendations.length,
    }, 'Recommendations retrieved successfully');
  });

  /**
   * GET /api/v1/marketplace/recommendations/for-listing/:listingId
   * Get content-based recommendations for a specific listing
   */
  static getListingRecommendations = asyncHandler(async (req: Request, res: Response) => {
    const { listingId } = req.params;
    const { limit = '10' } = req.query;
    const limitNum = Math.min(parseInt(limit as string, 10) || 10, 50);
    const userId = req.user?.id;

    // Get content-based recommendations for this listing
    const contentBased = await ModernMarketplace.recommendations.getContentBasedRecommendations(
      listingId,
      limitNum
    );

    // If user is authenticated, also get hybrid recommendations
    let hybrid: typeof contentBased = [];
    if (userId) {
      hybrid = await ModernMarketplace.recommendations.getHybridRecommendations(
        userId,
        listingId,
        limitNum
      );
    }

    ApiResponseHelper.success(res, {
      recommendations: hybrid.length > 0 ? hybrid : contentBased,
      type: hybrid.length > 0 ? 'hybrid' : 'content',
      listingId,
      count: hybrid.length > 0 ? hybrid.length : contentBased.length,
    }, 'Listing recommendations retrieved successfully');
  });

  /**
   * GET /api/v1/marketplace/recommendations/trending
   * Get trending listings
   */
  static getTrending = asyncHandler(async (req: Request, res: Response) => {
    const { limit = '20' } = req.query;
    const limitNum = Math.min(parseInt(limit as string, 10) || 20, 50);

    const recommendations = await ModernMarketplace.recommendations.getTrendingListings(limitNum);

    ApiResponseHelper.success(res, {
      recommendations,
      type: 'trending',
      count: recommendations.length,
    }, 'Trending listings retrieved successfully');
  });
}
