import { Request, Response, NextFunction } from 'express';
import { BadRequestError } from '../../../shared/errors';

/**
 * Middleware to validate request body size
 * This helps prevent DoS attacks and ensures we don't process oversized payloads
 */
export const validateRequestSize = (maxSizeBytes: number) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const contentLength = req.headers['content-length'];

    if (contentLength) {
      const size = parseInt(contentLength, 10);

      if (isNaN(size)) {
        throw new BadRequestError('Invalid Content-Length header');
      }

      if (size > maxSizeBytes) {
        const maxSizeMB = (maxSizeBytes / (1024 * 1024)).toFixed(2);
        throw new BadRequestError(
          `Request body too large. Maximum size is ${maxSizeMB}MB.`
        );
      }
    }

    // Also check actual body size if it's already parsed
    if (req.body && typeof req.body === 'object') {
      const bodyString = JSON.stringify(req.body);
      const bodySize = Buffer.byteLength(bodyString, 'utf8');

      if (bodySize > maxSizeBytes) {
        const maxSizeMB = (maxSizeBytes / (1024 * 1024)).toFixed(2);
        throw new BadRequestError(
          `Request body too large. Maximum size is ${maxSizeMB}MB.`
        );
      }
    }

    next();
  };
};
