/**
 * Order Controller
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { OrderService } from '../services/orderService';
import { CreatePrintOrderDTO, UpdateOrderStatusDTO, OrderQueryDTO } from '../dto';
import { BadRequestError } from '../../../shared/errors';

export class OrderController {
  /**
   * POST /api/v1/orders
   * Create a new print order
   */
  static createOrder = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const dto = new CreatePrintOrderDTO();
    const validated = dto.validate(req.body);

    const order = await OrderService.createOrder(req.user.userId, validated);
    ApiResponseHelper.created(res, order, 'Print order created successfully');
  });

  /**
   * GET /api/v1/orders
   * Get orders (filtered by user or admin view)
   */
  static getOrders = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const dto = new OrderQueryDTO();
    const validated = dto.validate(req.query);

    // If not admin, only show user's orders
    if (req.user.role !== 'admin') {
      validated.userId = req.user.userId;
    }

    const result = await OrderService.getOrders(validated);
    ApiResponseHelper.success(res, result, 'Orders retrieved successfully');
  });

  /**
   * GET /api/v1/orders/:id
   * Get a single order by ID
   */
  static getOrderById = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const { id } = req.params;
    if (!id) {
      throw new BadRequestError('Order ID is required');
    }

    // If not admin, verify ownership
    const userId = req.user.role !== 'admin' ? req.user.userId : undefined;
    const order = await OrderService.getOrderById(id, userId);

    ApiResponseHelper.success(res, order, 'Order retrieved successfully');
  });

  /**
   * PATCH /api/v1/orders/:id/status
   * Update order status (admin only)
   */
  static updateOrderStatus = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    if (req.user.role !== 'admin') {
      return ApiResponseHelper.error(res, 'Forbidden', 'Admin access required', 403);
    }

    const { id } = req.params;
    if (!id) {
      throw new BadRequestError('Order ID is required');
    }

    const dto = new UpdateOrderStatusDTO();
    const validated = dto.validate(req.body);

    const order = await OrderService.updateOrderStatus(id, validated);
    ApiResponseHelper.success(res, order, 'Order status updated successfully');
  });

  /**
   * GET /api/v1/orders/stats
   * Get order statistics (admin only)
   */
  static getOrderStats = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    if (req.user.role !== 'admin') {
      return ApiResponseHelper.error(res, 'Forbidden', 'Admin access required', 403);
    }

    const stats = await OrderService.getOrderStats();
    ApiResponseHelper.success(res, stats, 'Order statistics retrieved successfully');
  });
}

