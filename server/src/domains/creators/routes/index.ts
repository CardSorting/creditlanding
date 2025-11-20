import { Router } from 'express';
import { CreatorController } from '../controllers/creatorController';
import { validate } from '../../../shared/middleware/validator';
import { creatorQuerySchema } from '../validators';
import { usernameParamSchema } from '../../../shared/validators';

const router = Router();

router.get(
  '/creators',
  validate({ query: creatorQuerySchema }),
  CreatorController.getAll
);

router.get('/creators/top', CreatorController.getTop);

router.get(
  '/creators/:username',
  validate({ params: usernameParamSchema }),
  CreatorController.getByUsername
);

export default router;

