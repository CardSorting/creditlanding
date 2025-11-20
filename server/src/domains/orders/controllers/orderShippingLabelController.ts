/**
 * Order Shipping Label Controller
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { OrderShippingLabelService, CreateShippingLabelInput } from '../services/orderShippingLabelService';
import { requireRoles } from '../../../shared/middleware/auth';
import { z } from 'zod';

const createLabelSchema = z.object({
  carrier: z.string().min(1),
  service: z.string().min(1),
  dimensions: z.object({
    length: z.number().min(0),
    width: z.number().min(0),
    height: z.number().min(0),
    weight: z.number().min(0),
  }).optional(),
});

export class OrderShippingLabelController {
  /**
   * POST /api/v1/admin/orders/:id/shipping-label
   * Generate shipping label (admin only)
   */
  static generateLabel = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const validated = createLabelSchema.parse(req.body);
    
    const input: CreateShippingLabelInput = {
      orderId: id,
      carrier: validated.carrier,
      service: validated.service,
      dimensions: validated.dimensions,
    };

    const label = await OrderShippingLabelService.generateLabel(input);
    ApiResponseHelper.created(res, label, 'Shipping label generated successfully');
  });

  /**
   * GET /api/v1/orders/:id/shipping-label
   * Get shipping label
   */
  static getLabel = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const label = await OrderShippingLabelService.getLabel(id);
    ApiResponseHelper.success(res, label, 'Shipping label retrieved successfully');
  });
}

