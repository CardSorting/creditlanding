/**
 * Order Tracking Controller
 * Handles order tracking and status history
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { OrderStatusHistoryService } from '../services/orderStatusHistoryService';
import { OrderNotesService } from '../services/orderNotesService';
import { OrderService } from '../services/orderService';
import { BadRequestError } from '../../../shared/errors';
import { z } from 'zod';

const createNoteSchema = z.object({
  content: z.string().min(1).max(5000),
  isInternal: z.boolean().optional(),
});

export class OrderTrackingController {
  /**
   * GET /api/v1/orders/:id/tracking
   * Get order tracking information including status history
   */
  static getTracking = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const { id } = req.params;
    if (!id) {
      throw new BadRequestError('Order ID is required');
    }

    // Get order (verifies ownership)
    const userId = req.user.role !== 'admin' ? req.user.id : undefined;
    const order = await OrderService.getOrderById(id, userId);

    // Get status history
    const statusHistory = await OrderStatusHistoryService.getHistory(id);

    // Get notes (filtered by user role)
    const notes = await OrderNotesService.getNotes(id, req.user.id, req.user.role);

    return ApiResponseHelper.success(
      res,
      {
        order,
        statusHistory,
        notes,
      },
      'Order tracking information retrieved successfully'
    );
  });

  /**
   * POST /api/v1/orders/:id/notes
   * Add a note to an order
   */
  static addNote = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const { id } = req.params;
    if (!id) {
      throw new BadRequestError('Order ID is required');
    }

    // Verify order exists and user has access
    const userId = req.user.role !== 'admin' ? req.user.id : undefined;
    await OrderService.getOrderById(id, userId);

    const validated = createNoteSchema.parse(req.body);
    const noteType = req.user.role === 'admin' ? 'admin' : 'customer';

    const note = await OrderNotesService.createNote({
      orderId: id,
      userId: req.user.id,
      content: validated.content,
      noteType,
      isInternal: validated.isInternal || false,
    });

    return ApiResponseHelper.created(res, note, 'Order note added successfully');
  });

  /**
   * DELETE /api/v1/orders/:id/notes/:noteId
   * Delete an order note
   */
  static deleteNote = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const { id, noteId } = req.params;
    if (!id || !noteId) {
      throw new BadRequestError('Order ID and Note ID are required');
    }

    // Verify order exists and user has access
    const userId = req.user.role !== 'admin' ? req.user.id : undefined;
    await OrderService.getOrderById(id, userId);

    await OrderNotesService.deleteNote(noteId, req.user.id, req.user.role);
    return ApiResponseHelper.success(res, null, 'Order note deleted successfully');
  });
}

