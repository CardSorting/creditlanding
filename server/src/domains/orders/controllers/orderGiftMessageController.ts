/**
 * Order Gift Message Controller
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { OrderGiftMessageService, CreateGiftMessageInput } from '../services/orderGiftMessageService';
import { z } from 'zod';

const giftMessageSchema = z.object({
  fromName: z.string().min(1).max(255),
  toName: z.string().min(1).max(255),
  message: z.string().min(1).max(500),
});

export class OrderGiftMessageController {
  /**
   * POST /api/v1/orders/:id/gift-message
   * Set gift message for an order
   */
  static setGiftMessage = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const validated = giftMessageSchema.parse(req.body);
    
    const input: CreateGiftMessageInput = {
      fromName: validated.fromName,
      toName: validated.toName,
      message: validated.message,
    };

    const giftMessage = await OrderGiftMessageService.setGiftMessage(id, input);
    ApiResponseHelper.created(res, giftMessage, 'Gift message set successfully');
  });

  /**
   * GET /api/v1/orders/:id/gift-message
   * Get gift message for an order
   */
  static getGiftMessage = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const giftMessage = await OrderGiftMessageService.getGiftMessage(id);
    ApiResponseHelper.success(res, giftMessage, 'Gift message retrieved successfully');
  });

  /**
   * DELETE /api/v1/orders/:id/gift-message
   * Delete gift message
   */
  static deleteGiftMessage = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    await OrderGiftMessageService.deleteGiftMessage(id);
    ApiResponseHelper.success(res, null, 'Gift message deleted successfully');
  });
}

