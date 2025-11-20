import { Router } from 'express';
import { DesignController } from '../controllers/designController';
import { UserDesignController } from '../controllers/userDesignController';
import { validate } from '../../../shared/middleware/validator';
import {
  designQuerySchema,
  userDesignCreateSchema,
  userDesignQuerySchema,
} from '../validators';
import { idParamSchema } from '../../../shared/validators';

const router = Router();

// Public Designs
router.get(
  '/designs',
  validate({ query: designQuerySchema }),
  DesignController.getAll
);

router.get('/designs/stats', DesignController.getStats);

router.get(
  '/designs/:id',
  validate({ params: idParamSchema }),
  DesignController.getById
);

// User Designs (requires authentication)
router.post(
  '/designs/my',
  validate({ body: userDesignCreateSchema }),
  UserDesignController.create
);

router.get(
  '/designs/my',
  validate({ query: userDesignQuerySchema }),
  UserDesignController.getMyDesigns
);

router.get('/designs/my/stats', UserDesignController.getMyStats);

router.get('/designs/my/purchased', UserDesignController.getPurchasedDesigns);

router.get(
  '/designs/my/:id',
  validate({ params: idParamSchema }),
  UserDesignController.getById
);

router.delete(
  '/designs/my/:id',
  validate({ params: idParamSchema }),
  UserDesignController.delete
);

export default router;

