/**
 * Order Return Controller
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { OrderReturnService, CreateReturnInput, UpdateReturnInput } from '../services/orderReturnService';
import { BadRequestError } from '../../../shared/errors';
import { z } from 'zod';
import { requireRoles } from '../../../shared/middleware/auth';

const createReturnSchema = z.object({
  orderId: z.string().uuid(),
  returnReason: z.enum(['defective', 'wrong_item', 'not_as_described', 'changed_mind', 'other']),
  reasonDescription: z.string().max(1000).optional(),
});

const updateReturnSchema = z.object({
  returnStatus: z.enum(['requested', 'approved', 'rejected', 'received', 'refunded', 'cancelled']).optional(),
  refundAmount: z.number().min(0).optional(),
  refundMethod: z.string().optional(),
  trackingNumber: z.string().optional(),
  adminNotes: z.string().max(2000).optional(),
});

export class OrderReturnController {
  /**
   * POST /api/v1/orders/:id/returns
   * Create a return request
   */
  static createReturn = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const { id } = req.params;
    if (!id) {
      throw new BadRequestError('Order ID is required');
    }

    const validated = createReturnSchema.parse({ ...req.body, orderId: id });
    const input: CreateReturnInput = {
      orderId: validated.orderId,
      userId: req.user.id,
      returnReason: validated.returnReason,
      reasonDescription: validated.reasonDescription,
    };

    const returnRequest = await OrderReturnService.createReturn(input);
    return ApiResponseHelper.created(res, returnRequest, 'Return request created successfully');
  });

  /**
   * GET /api/v1/orders/:id/returns
   * Get return request for an order
   */
  static getReturn = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const { id } = req.params;
    if (!id) {
      throw new BadRequestError('Order ID is required');
    }

    const userId = req.user.role !== 'admin' ? req.user.id : undefined;
    const returnRequest = await OrderReturnService.getReturnByOrderId(id, userId);
    return ApiResponseHelper.success(res, returnRequest, 'Return request retrieved successfully');
  });

  /**
   * PATCH /api/v1/orders/returns/:returnId
   * Update return request (admin only)
   */
  static updateReturn = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const { returnId } = req.params;
    if (!returnId) {
      throw new BadRequestError('Return ID is required');
    }

    const validated = updateReturnSchema.parse(req.body);
    const input: UpdateReturnInput = {
      returnStatus: validated.returnStatus,
      refundAmount: validated.refundAmount,
      refundMethod: validated.refundMethod,
      trackingNumber: validated.trackingNumber,
      adminNotes: validated.adminNotes,
    };

    const returnRequest = await OrderReturnService.updateReturn(returnId, input);
    return ApiResponseHelper.success(res, returnRequest, 'Return request updated successfully');
  });

  /**
   * POST /api/v1/orders/returns/:returnId/cancel
   * Cancel return request
   */
  static cancelReturn = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const { returnId } = req.params;
    if (!returnId) {
      throw new BadRequestError('Return ID is required');
    }

    const returnRequest = await OrderReturnService.cancelReturn(returnId, req.user.id);
    return ApiResponseHelper.success(res, returnRequest, 'Return request cancelled successfully');
  });
}

