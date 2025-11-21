/**
 * Credit Routes
 */

import { Router } from 'express';
import { auth } from '../../../shared/middleware/auth';
import { CreditController } from '../controllers/creditController';

const router = Router();

/**
 * All credit routes require authentication
 */
router.use(auth);

/**
 * POST /api/v1/credits/claim
 * Claim daily free credits
 */
router.post('/claim', CreditController.claimDailyCredits);

/**
 * GET /api/v1/credits/wallet
 * Get wallet summary
 */
router.get('/wallet', CreditController.getWalletSummary);

/**
 * GET /api/v1/credits/balance
 * Get current balance
 */
router.get('/balance', CreditController.getBalance);

/**
 * GET /api/v1/credits/transactions
 * Get transaction history
 */
router.get('/transactions', CreditController.getTransactions);

export default router;

