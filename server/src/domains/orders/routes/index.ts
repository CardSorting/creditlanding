import { Router } from 'express';
import { OrderController } from '../controllers/orderController';
import { attachAuthenticatedUser, requireRoles } from '../../../shared/middleware/auth';

const router = Router();

// All order routes require authentication
router.use(attachAuthenticatedUser);

/**
 * @swagger
 * /api/v1/orders:
 *   post:
 *     summary: Create a new print order
 *     description: Users can order decals from their gallery sets
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - designSetId
 *               - shippingName
 *               - shippingEmail
 *               - shippingAddressLine1
 *               - shippingCity
 *               - shippingState
 *               - shippingPostalCode
 *               - variantType
 *             properties:
 *               designSetId:
 *                 type: string
 *                 format: uuid
 *               shippingName:
 *                 type: string
 *               shippingEmail:
 *                 type: string
 *               shippingAddressLine1:
 *                 type: string
 *               shippingAddressLine2:
 *                 type: string
 *               shippingCity:
 *                 type: string
 *               shippingState:
 *                 type: string
 *               shippingPostalCode:
 *                 type: string
 *               shippingCountry:
 *                 type: string
 *                 default: US
 *               shippingPhone:
 *                 type: string
 *               quantity:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 10
 *                 default: 1
 *               variantType:
 *                 type: string
 *                 enum: [alpha, beta, both]
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Order created successfully
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 */
router.post('/orders', OrderController.createOrder);

/**
 * @swagger
 * /api/v1/orders:
 *   get:
 *     summary: Get orders
 *     description: Get orders (user's own orders, or all orders for admin)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, processing, shipped, delivered, cancelled]
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 50
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *     responses:
 *       200:
 *         description: Orders retrieved successfully
 */
router.get('/orders', OrderController.getOrders);

/**
 * @swagger
 * /api/v1/orders/:id:
 *   get:
 *     summary: Get order by ID
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Order retrieved successfully
 *       404:
 *         description: Order not found
 */
router.get('/orders/:id', OrderController.getOrderById);

/**
 * @swagger
 * /api/v1/orders/:id/status:
 *   patch:
 *     summary: Update order status (admin only)
 *     tags: [Orders, Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, processing, shipped, delivered, cancelled]
 *               adminNotes:
 *                 type: string
 *               trackingNumber:
 *                 type: string
 *     responses:
 *       200:
 *         description: Order status updated successfully
 *       403:
 *         description: Admin access required
 */
router.patch('/orders/:id/status', requireRoles('admin'), OrderController.updateOrderStatus);

/**
 * @swagger
 * /api/v1/admin/orders/stats:
 *   get:
 *     summary: Get order statistics (admin only)
 *     tags: [Orders, Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Order statistics retrieved successfully
 *       403:
 *         description: Admin access required
 */
router.get('/admin/orders/stats', requireRoles('admin'), OrderController.getOrderStats);

export default router;

