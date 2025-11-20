import { Request, Response, NextFunction } from 'express';
import { BadRequestError } from '../../../shared/errors';
import { config } from '../../../infrastructure/config';

/**
 * Normalize query params to avoid HTTP parameter pollution by keeping only the first value.
 */
export const normalizeQueryParams = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const normalized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(req.query)) {
    normalized[key] = Array.isArray(value) ? value[0] : value;
  }

  req.query = normalized as any;
  next();
};

/**
 * Enforce JSON body on mutating requests to prevent ambiguous parsing and reduce attack surface.
 */
export const enforceJsonBody = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const methodsRequiringJson = ['POST', 'PUT', 'PATCH'];
  if (!methodsRequiringJson.includes(req.method)) {
    return next();
  }

  const contentType = req.headers['content-type'];

  if (!contentType) {
    throw new BadRequestError('Content-Type header is required');
  }

  const isJson = contentType.includes('application/json');
  const isForm = contentType.includes('application/x-www-form-urlencoded');

  if (!isJson && !isForm) {
    throw new BadRequestError('Unsupported Content-Type. Use application/json.');
  }

  return next();
};

/**
 * Add API version header for consumers.
 */
export const attachApiVersion = (
  _req: Request,
  res: Response,
  next: NextFunction
): void => {
  res.setHeader('X-API-Version', config.api.version);
  next();
};
