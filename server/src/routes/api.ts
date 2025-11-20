import { Router } from 'express';
import v1Routes from '../api/v1/routes';
import { API_VERSIONS } from '../shared/constants';

const router = Router();

// API versioning
router.use(`/${API_VERSIONS.V1}`, v1Routes);

// Default to v1 for backward compatibility
router.use('/', v1Routes);

export default router;
