/**
 * Order Metadata Controller
 */

import { Request, Response } from 'express';
import { asyncHandler } from '../../../shared/middleware/errorHandler';
import { ApiResponseHelper } from '../../../shared/utils/response';
import { OrderMetadataService, SetMetadataInput } from '../services/orderMetadataService';
import { z } from 'zod';

const setMetadataSchema = z.object({
  key: z.string().min(1).max(255),
  value: z.string(),
});

const setMultipleMetadataSchema = z.record(z.string());

export class OrderMetadataController {
  /**
   * POST /api/v1/orders/:id/metadata
   * Set metadata for an order
   */
  static setMetadata = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const validated = setMetadataSchema.parse(req.body);
    
    const input: SetMetadataInput = {
      key: validated.key,
      value: validated.value,
    };

    const metadata = await OrderMetadataService.setMetadata(id, input);
    ApiResponseHelper.created(res, metadata, 'Metadata set successfully');
  });

  /**
   * POST /api/v1/orders/:id/metadata/bulk
   * Set multiple metadata entries
   */
  static setMultipleMetadata = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const validated = setMultipleMetadataSchema.parse(req.body);
    
    const metadata = await OrderMetadataService.setMultipleMetadata(id, validated);
    ApiResponseHelper.success(res, metadata, 'Metadata set successfully');
  });

  /**
   * GET /api/v1/orders/:id/metadata
   * Get all metadata for an order
   */
  static getMetadata = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const metadata = await OrderMetadataService.getMetadata(id);
    ApiResponseHelper.success(res, metadata, 'Metadata retrieved successfully');
  });

  /**
   * GET /api/v1/orders/:id/metadata/:key
   * Get specific metadata key
   */
  static getMetadataKey = asyncHandler(async (req: Request, res: Response) => {
    const { id, key } = req.params;
    const value = await OrderMetadataService.getMetadataKey(id, key);
    ApiResponseHelper.success(res, { key, value }, 'Metadata key retrieved successfully');
  });

  /**
   * DELETE /api/v1/orders/:id/metadata/:key
   * Delete metadata key
   */
  static deleteMetadata = asyncHandler(async (req: Request, res: Response) => {
    const { id, key } = req.params;
    await OrderMetadataService.deleteMetadata(id, key);
    ApiResponseHelper.success(res, null, 'Metadata deleted successfully');
  });
}

