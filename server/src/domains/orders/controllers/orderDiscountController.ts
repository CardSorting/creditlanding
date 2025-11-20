/**
 * Order Discount Controller
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { OrderDiscountService, CreateDiscountInput, ApplyDiscountResult } from '../services/orderDiscountService';
import { BadRequestError } from '../../../shared/errors';
import { z } from 'zod';
import { requireRoles } from '../../../shared/middleware/auth';

const createDiscountSchema = z.object({
  code: z.string().min(1).max(50),
  name: z.string().max(255).optional(),
  description: z.string().optional(),
  discountType: z.enum(['percentage', 'fixed_amount', 'free_shipping']),
  discountValue: z.number().min(0),
  minimumOrderAmount: z.number().min(0).optional(),
  maximumDiscountAmount: z.number().min(0).optional(),
  usageLimit: z.number().int().min(1).optional(),
  startsAt: z.string().datetime().optional(),
  endsAt: z.string().datetime().optional(),
});

const validateDiscountSchema = z.object({
  code: z.string().min(1),
  orderAmount: z.number().min(0),
});

export class OrderDiscountController {
  /**
   * POST /api/v1/admin/discounts
   * Create a discount (admin only)
   */
  static createDiscount = asyncHandler(async (req: Request, res: Response) => {
    const validated = createDiscountSchema.parse(req.body);
    const input: CreateDiscountInput = {
      code: validated.code,
      name: validated.name,
      description: validated.description,
      discountType: validated.discountType,
      discountValue: validated.discountValue,
      minimumOrderAmount: validated.minimumOrderAmount,
      maximumDiscountAmount: validated.maximumDiscountAmount,
      usageLimit: validated.usageLimit,
      startsAt: validated.startsAt ? new Date(validated.startsAt) : undefined,
      endsAt: validated.endsAt ? new Date(validated.endsAt) : undefined,
    };

    const discount = await OrderDiscountService.createDiscount(input);
    ApiResponseHelper.created(res, discount, 'Discount created successfully');
  });

  /**
   * POST /api/v1/discounts/validate
   * Validate a discount code
   */
  static validateDiscount = asyncHandler(async (req: Request, res: Response) => {
    const validated = validateDiscountSchema.parse(req.body);
    const result = await OrderDiscountService.validateDiscount(validated.code, validated.orderAmount);
    ApiResponseHelper.success(res, result, 'Discount validated successfully');
  });

  /**
   * GET /api/v1/discounts/active
   * Get all active discounts
   */
  static getActiveDiscounts = asyncHandler(async (req: Request, res: Response) => {
    const discounts = await OrderDiscountService.getActiveDiscounts();
    ApiResponseHelper.success(res, discounts, 'Active discounts retrieved successfully');
  });
}

