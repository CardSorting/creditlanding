/**
 * Checkout Controller
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { CheckoutSessionService } from '../services/checkoutSessionService';
import { CreateCheckoutSessionDTO, UpdateCheckoutSessionDTO } from '../dto/checkout.dto';
import { BadRequestError } from '../../../shared/errors';

export class CheckoutController {
  /**
   * POST /api/v1/checkout/sessions
   * Create a new checkout session
   */
  static createSession = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const dto = new CreateCheckoutSessionDTO();
    const validated = dto.validate(req.body) as any;

    const session = await CheckoutSessionService.createSession(req.user.userId, validated);
    return ApiResponseHelper.created(res, session, 'Checkout session created successfully');
  });

  /**
   * GET /api/v1/checkout/sessions/:id
   * Get a checkout session by ID
   */
  static getSession = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const { id } = req.params;
    if (!id) {
      throw new BadRequestError('Session ID is required');
    }

    const session = await CheckoutSessionService.getSession(id, req.user.userId);
    return ApiResponseHelper.success(res, session, 'Checkout session retrieved successfully');
  });

  /**
   * GET /api/v1/checkout/sessions/active/:designSetId
   * Get active checkout session for a design set
   */
  static getActiveSession = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const { designSetId } = req.params;
    if (!designSetId) {
      throw new BadRequestError('Design set ID is required');
    }

    const session = await CheckoutSessionService.getActiveSession(req.user.userId, designSetId);
    return ApiResponseHelper.success(res, session || null, 'Active checkout session retrieved successfully');
  });

  /**
   * PATCH /api/v1/checkout/sessions/:id
   * Update a checkout session
   */
  static updateSession = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const { id } = req.params;
    if (!id) {
      throw new BadRequestError('Session ID is required');
    }

    const dto = new UpdateCheckoutSessionDTO();
    const validated = dto.validate(req.body) as any;

    const session = await CheckoutSessionService.updateSession(id, req.user.userId, validated);
    return ApiResponseHelper.success(res, session, 'Checkout session updated successfully');
  });

  /**
   * DELETE /api/v1/checkout/sessions/:id
   * Delete a checkout session
   */
  static deleteSession = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const { id } = req.params;
    if (!id) {
      throw new BadRequestError('Session ID is required');
    }

    await CheckoutSessionService.deleteSession(id, req.user.userId);
    return ApiResponseHelper.success(res, null, 'Checkout session deleted successfully');
  });
}

