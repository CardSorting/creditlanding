import { Request, Response, NextFunction } from 'express';
import { requestContext } from '../../../shared/utils/requestContext';

/**
 * Propagate request metadata through async calls for richer logging.
 */
export const requestContextMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const context = {
    requestId: req.id || 'unknown',
    method: req.method,
    path: req.path,
    userId: req.user?.id,
    role: req.user?.role,
  };

  requestContext.run(context, () => next());
};
