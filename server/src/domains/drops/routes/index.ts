/**
 * Drop Routes
 * All drop-related API endpoints
 * 
 * SEPARATED FROM MARKETPLACE - Drops are a distinct NFT-style system
 * Routes are under /api/v1/drops (not /api/v1/marketplace/drops)
 */

import { Router } from 'express';
import { DropController } from '../controllers/dropController';

const router = Router();

/**
 * @swagger
 * /api/v1/drops/upcoming:
 *   get:
 *     summary: Get upcoming drops
 *     description: Retrieve scheduled drops that haven't started yet (for countdown/anticipation)
 *     tags: [Drops]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Maximum number of drops to return
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of drops to skip
 *     responses:
 *       200:
 *         description: Upcoming drops retrieved successfully
 */
router.get('/upcoming', DropController.getUpcomingDrops);

/**
 * @swagger
 * /api/v1/drops/live:
 *   get:
 *     summary: Get live drops
 *     description: Retrieve drops that are currently active and available for purchase
 *     tags: [Drops]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *         description: Maximum number of drops to return
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *         description: Number of drops to skip
 *     responses:
 *       200:
 *         description: Live drops retrieved successfully
 */
router.get('/live', DropController.getLiveDrops);

/**
 * @swagger
 * /api/v1/drops/seller/{sellerId}:
 *   get:
 *     summary: Get unique drops for a seller
 *     description: Retrieve unique drops for a seller (mirrors NFT mint uniqueness - one drop per design set). Returns only the most relevant drop per design_set_id, prioritizing live > upcoming > ended.
 *     tags: [Drops]
 *     parameters:
 *       - in: path
 *         name: sellerId
 *         required: true
 *         schema:
 *           type: string
 *         description: Seller ID
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [all, live, upcoming, ended]
 *           default: all
 *         description: Filter drops by status
 *     responses:
 *       200:
 *         description: Unique seller drops retrieved successfully
 */
router.get('/seller/:sellerId', DropController.getSellerDrops);

/**
 * @swagger
 * /api/v1/drops/update-statuses:
 *   post:
 *     summary: Update drop statuses
 *     description: Manually trigger drop status updates (also runs automatically). Admin only recommended.
 *     tags: [Drops]
 *     responses:
 *       200:
 *         description: Drop statuses updated successfully
 */
router.post('/update-statuses', DropController.updateDropStatuses);

export default router;

