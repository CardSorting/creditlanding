import { Response } from 'express';
import { ApiResponse } from '../types';

/**
 * Standardized API response helper
 */
export class ApiResponseHelper {
  static success<T>(
    res: Response,
    data: T,
    message?: string,
    statusCode: number = 200
  ): Response {
    const response: ApiResponse<T> = {
      success: true,
      data,
      message,
      timestamp: new Date().toISOString(),
    };
    return res.status(statusCode).json(response);
  }

  static error(
    res: Response,
    error: string,
    message?: string,
    statusCode: number = 500,
    details?: Record<string, unknown> | unknown[]
  ): Response {
    const response: ApiResponse<never> = {
      success: false,
      error,
      message,
      timestamp: new Date().toISOString(),
      ...(details !== undefined ? { details } : {}),
    };
    return res.status(statusCode).json(response);
  }

  static created<T>(
    res: Response,
    data: T,
    message?: string
  ): Response {
    return this.success(res, data, message, 201);
  }

  static noContent(res: Response): Response {
    return res.status(204).send();
  }
}
