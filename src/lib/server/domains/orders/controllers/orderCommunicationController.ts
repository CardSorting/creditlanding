/**
 * Order Communication Controller
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { OrderCommunicationService, CreateCommunicationInput } from '../services/orderCommunicationService';
import { z } from 'zod';

const createCommunicationSchema = z.object({
  communicationType: z.enum(['email', 'sms', 'phone', 'chat', 'note', 'system']),
  direction: z.enum(['inbound', 'outbound']),
  subject: z.string().max(500).optional(),
  content: z.string().min(1),
  fromEmail: z.string().email().optional(),
  toEmail: z.string().email().optional(),
  fromPhone: z.string().optional(),
  toPhone: z.string().optional(),
});

export class OrderCommunicationController {
  /**
   * POST /api/v1/orders/:id/communications
   * Create communication record
   */
  static createCommunication = asyncHandler(async (req: Request, res: Response) => {
    if (!req.user) {
      return ApiResponseHelper.error(res, 'Unauthorized', 'Authentication required', 401);
    }

    const { id } = req.params;
    const validated = createCommunicationSchema.parse(req.body);
    
    const input: CreateCommunicationInput = {
      orderId: id,
      communicationType: validated.communicationType,
      direction: validated.direction,
      subject: validated.subject,
      content: validated.content,
      fromEmail: validated.fromEmail,
      toEmail: validated.toEmail,
      fromPhone: validated.fromPhone,
      toPhone: validated.toPhone,
      createdBy: req.user.id,
    };

    const communication = await OrderCommunicationService.createCommunication(input);
    return ApiResponseHelper.created(res, communication, 'Communication created successfully');
  });

  /**
   * GET /api/v1/orders/:id/communications
   * Get communications for an order
   */
  static getCommunications = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const communications = await OrderCommunicationService.getCommunications(id);
    ApiResponseHelper.success(res, communications, 'Communications retrieved successfully');
  });

  /**
   * POST /api/v1/orders/communications/:communicationId/read
   * Mark communication as read
   */
  static markAsRead = asyncHandler(async (req: Request, res: Response) => {
    const { communicationId } = req.params;
    await OrderCommunicationService.markAsRead(communicationId);
    ApiResponseHelper.success(res, null, 'Communication marked as read');
  });

  /**
   * GET /api/v1/orders/:id/communications/unread-count
   * Get unread communications count
   */
  static getUnreadCount = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const count = await OrderCommunicationService.getUnreadCount(id);
    ApiResponseHelper.success(res, { count }, 'Unread count retrieved successfully');
  });
}

