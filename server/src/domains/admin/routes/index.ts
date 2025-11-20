import { Router } from 'express';
import { AdminController } from '../controllers/adminController';
import { requireRoles } from '../../../shared/middleware/auth';

const router = Router();

// Admin diagnostics (RBAC protected)
router.get('/admin/health', requireRoles('admin'), AdminController.health);

// Admin observability: log level
router.get('/admin/log-level', requireRoles('admin'), AdminController.getLogLevel);

export default router;

