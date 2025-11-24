import { Router } from 'express';
import { OrderController } from '../controllers/orderController';
import { CheckoutController } from '../controllers/checkoutController';
import { SavedAddressController } from '../controllers/savedAddressController';
import { OrderTrackingController } from '../controllers/orderTrackingController';
import { OrderAnalyticsController } from '../controllers/orderAnalyticsController';
import { OrderExportController } from '../controllers/orderExportController';
import { OrderBulkController } from '../controllers/orderBulkController';
import { OrderDiscountController } from '../controllers/orderDiscountController';
import { OrderReturnController } from '../controllers/orderReturnController';
import { OrderSearchController } from '../controllers/orderSearchController';
import { OrderInvoiceController } from '../controllers/orderInvoiceController';
import { OrderPackingListController } from '../controllers/orderPackingListController';
import { OrderReceiptController } from '../controllers/orderReceiptController';
import { OrderShippingLabelController } from '../controllers/orderShippingLabelController';
import { OrderMetadataController } from '../controllers/orderMetadataController';
import { OrderGiftMessageController } from '../controllers/orderGiftMessageController';
import { AbandonedCartController } from '../controllers/abandonedCartController';
import { OrderCommunicationController } from '../controllers/orderCommunicationController';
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

/**
 * Checkout Session Routes
 */

/**
 * @swagger
 * /api/v1/checkout/sessions:
 *   post:
 *     summary: Create a new checkout session
 *     description: Creates a checkout session for managing the order flow
 *     tags: [Checkout]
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
 *               - variantType
 *             properties:
 *               designSetId:
 *                 type: string
 *                 format: uuid
 *               variantType:
 *                 type: string
 *                 enum: [alpha, beta, both]
 *               quantity:
 *                 type: number
 *                 minimum: 1
 *                 maximum: 10
 *                 default: 1
 *     responses:
 *       201:
 *         description: Checkout session created successfully
 */
router.post('/checkout/sessions', CheckoutController.createSession);

/**
 * @swagger
 * /api/v1/checkout/sessions/:id:
 *   get:
 *     summary: Get checkout session by ID
 *     tags: [Checkout]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Checkout session retrieved successfully
 */
router.get('/checkout/sessions/:id', CheckoutController.getSession);

/**
 * @swagger
 * /api/v1/checkout/sessions/active/:designSetId:
 *   get:
 *     summary: Get active checkout session for design set
 *     tags: [Checkout]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Active checkout session retrieved successfully
 */
router.get('/checkout/sessions/active/:designSetId', CheckoutController.getActiveSession);

/**
 * @swagger
 * /api/v1/checkout/sessions/:id:
 *   patch:
 *     summary: Update checkout session
 *     tags: [Checkout]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Checkout session updated successfully
 */
router.patch('/checkout/sessions/:id', CheckoutController.updateSession);

/**
 * @swagger
 * /api/v1/checkout/sessions/:id:
 *   delete:
 *     summary: Delete checkout session
 *     tags: [Checkout]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Checkout session deleted successfully
 */
router.delete('/checkout/sessions/:id', CheckoutController.deleteSession);

/**
 * Order Cancellation Routes
 */

/**
 * @swagger
 * /api/v1/orders/:id/cancel:
 *   post:
 *     summary: Cancel an order (user can cancel their own pending orders)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Order cancelled successfully
 *       400:
 *         description: Order cannot be cancelled
 */
router.post('/orders/:id/cancel', OrderController.cancelOrder);

/**
 * Saved Address Routes
 */

/**
 * @swagger
 * /api/v1/addresses:
 *   get:
 *     summary: Get all saved addresses for the current user
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Saved addresses retrieved successfully
 */
router.get('/addresses', SavedAddressController.getAddresses);

/**
 * @swagger
 * /api/v1/addresses/default:
 *   get:
 *     summary: Get default address for the current user
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Default address retrieved successfully
 */
router.get('/addresses/default', SavedAddressController.getDefaultAddress);

/**
 * @swagger
 * /api/v1/addresses:
 *   post:
 *     summary: Create a new saved address
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Saved address created successfully
 */
router.post('/addresses', SavedAddressController.createAddress);

/**
 * @swagger
 * /api/v1/addresses/:id:
 *   get:
 *     summary: Get a saved address by ID
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Saved address retrieved successfully
 */
router.get('/addresses/:id', SavedAddressController.getAddress);

/**
 * @swagger
 * /api/v1/addresses/:id:
 *   patch:
 *     summary: Update a saved address
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Saved address updated successfully
 */
router.patch('/addresses/:id', SavedAddressController.updateAddress);

/**
 * @swagger
 * /api/v1/addresses/:id:
 *   delete:
 *     summary: Delete a saved address
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Saved address deleted successfully
 */
router.delete('/addresses/:id', SavedAddressController.deleteAddress);

/**
 * Order Tracking Routes
 */

/**
 * @swagger
 * /api/v1/orders/:id/tracking:
 *   get:
 *     summary: Get order tracking information including status history
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Order tracking information retrieved successfully
 */
router.get('/orders/:id/tracking', OrderTrackingController.getTracking);

/**
 * @swagger
 * /api/v1/orders/:id/notes:
 *   post:
 *     summary: Add a note to an order
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Order note added successfully
 */
router.post('/orders/:id/notes', OrderTrackingController.addNote);

/**
 * @swagger
 * /api/v1/orders/:id/notes/:noteId:
 *   delete:
 *     summary: Delete an order note
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Order note deleted successfully
 */
router.delete('/orders/:id/notes/:noteId', OrderTrackingController.deleteNote);

/**
 * Order Analytics Routes (Admin Only)
 */

/**
 * @swagger
 * /api/v1/admin/orders/analytics:
 *   get:
 *     summary: Get order analytics
 *     tags: [Orders, Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Order analytics retrieved successfully
 */
router.get('/admin/orders/analytics', requireRoles('admin'), OrderAnalyticsController.getAnalytics);

/**
 * @swagger
 * /api/v1/admin/orders/trends:
 *   get:
 *     summary: Get order trends
 *     tags: [Orders, Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Order trends retrieved successfully
 */
router.get('/admin/orders/trends', requireRoles('admin'), OrderAnalyticsController.getTrends);

/**
 * Order Export Routes (Admin Only)
 */

/**
 * @swagger
 * /api/v1/admin/orders/export:
 *   get:
 *     summary: Export orders to CSV or JSON
 *     tags: [Orders, Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: format
 *         schema:
 *           type: string
 *           enum: [csv, json]
 *           default: csv
 *     responses:
 *       200:
 *         description: Orders exported successfully
 */
router.get('/admin/orders/export', requireRoles('admin'), OrderExportController.exportOrders);

/**
 * Order Bulk Operations Routes (Admin Only)
 */

/**
 * @swagger
 * /api/v1/admin/orders/bulk:
 *   post:
 *     summary: Execute bulk operation on orders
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
 *               - operation
 *               - orderIds
 *             properties:
 *               operation:
 *                 type: string
 *                 enum: [update_status, add_tags, remove_tags, delete]
 *               orderIds:
 *                 type: array
 *                 items:
 *                   type: string
 *               params:
 *                 type: object
 *     responses:
 *       200:
 *         description: Bulk operation completed
 */
router.post('/admin/orders/bulk', requireRoles('admin'), OrderBulkController.executeBulkOperation);

/**
 * Order Search Routes
 */

/**
 * @swagger
 * /api/v1/orders/search:
 *   get:
 *     summary: Enhanced order search with multiple filters
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: searchTerm
 *         schema:
 *           type: string
 *       - in: query
 *         name: orderNumber
 *         schema:
 *           type: string
 *       - in: query
 *         name: tags
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Orders retrieved successfully
 */
router.get('/orders/search', OrderSearchController.searchOrders);

/**
 * Discount Routes
 */

/**
 * @swagger
 * /api/v1/admin/discounts:
 *   post:
 *     summary: Create a discount code (admin only)
 *     tags: [Discounts, Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Discount created successfully
 */
router.post('/admin/discounts', requireRoles('admin'), OrderDiscountController.createDiscount);

/**
 * @swagger
 * /api/v1/discounts/validate:
 *   post:
 *     summary: Validate a discount code
 *     tags: [Discounts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Discount validated successfully
 */
router.post('/discounts/validate', OrderDiscountController.validateDiscount);

/**
 * @swagger
 * /api/v1/discounts/active:
 *   get:
 *     summary: Get all active discounts
 *     tags: [Discounts]
 *     responses:
 *       200:
 *         description: Active discounts retrieved successfully
 */
router.get('/discounts/active', OrderDiscountController.getActiveDiscounts);

/**
 * Return Routes
 */

/**
 * @swagger
 * /api/v1/orders/:id/returns:
 *   post:
 *     summary: Create a return request
 *     tags: [Returns]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Return request created successfully
 */
router.post('/orders/:id/returns', OrderReturnController.createReturn);

/**
 * @swagger
 * /api/v1/orders/:id/returns:
 *   get:
 *     summary: Get return request for an order
 *     tags: [Returns]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Return request retrieved successfully
 */
router.get('/orders/:id/returns', OrderReturnController.getReturn);

/**
 * @swagger
 * /api/v1/orders/returns/:returnId:
 *   patch:
 *     summary: Update return request (admin only)
 *     tags: [Returns, Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Return request updated successfully
 */
router.patch('/orders/returns/:returnId', requireRoles('admin'), OrderReturnController.updateReturn);

/**
 * @swagger
 * /api/v1/orders/returns/:returnId/cancel:
 *   post:
 *     summary: Cancel return request
 *     tags: [Returns]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Return request cancelled successfully
 */
router.post('/orders/returns/:returnId/cancel', OrderReturnController.cancelReturn);

/**
 * Order Invoice Routes
 */

/**
 * @swagger
 * /api/v1/orders/:id/invoice/html:
 *   get:
 *     summary: Get HTML invoice
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: HTML invoice generated successfully
 */
router.get('/orders/:id/invoice/html', OrderInvoiceController.getHTMLInvoice);

/**
 * @swagger
 * /api/v1/orders/:id/invoice/pdf:
 *   get:
 *     summary: Get PDF invoice
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: PDF invoice generated successfully
 */
router.get('/orders/:id/invoice/pdf', OrderInvoiceController.getPDFInvoice);

/**
 * Order Packing List Routes
 */

/**
 * @swagger
 * /api/v1/orders/:id/packing-list/html:
 *   get:
 *     summary: Get HTML packing list
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: HTML packing list generated successfully
 */
router.get('/orders/:id/packing-list/html', OrderPackingListController.getHTMLPackingList);

/**
 * @swagger
 * /api/v1/orders/:id/packing-list/pdf:
 *   get:
 *     summary: Get PDF packing list
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: PDF packing list generated successfully
 */
router.get('/orders/:id/packing-list/pdf', OrderPackingListController.getPDFPackingList);

/**
 * Order Receipt Routes
 */

/**
 * @swagger
 * /api/v1/orders/:id/receipt/html:
 *   get:
 *     summary: Get HTML receipt
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: HTML receipt generated successfully
 */
router.get('/orders/:id/receipt/html', OrderReceiptController.getHTMLReceipt);

/**
 * @swagger
 * /api/v1/orders/:id/receipt/pdf:
 *   get:
 *     summary: Get PDF receipt
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: PDF receipt generated successfully
 */
router.get('/orders/:id/receipt/pdf', OrderReceiptController.getPDFReceipt);

/**
 * Order Shipping Label Routes
 */

/**
 * @swagger
 * /api/v1/admin/orders/:id/shipping-label:
 *   post:
 *     summary: Generate shipping label (admin only)
 *     tags: [Orders, Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Shipping label generated successfully
 */
router.post('/admin/orders/:id/shipping-label', requireRoles('admin'), OrderShippingLabelController.generateLabel);

/**
 * @swagger
 * /api/v1/orders/:id/shipping-label:
 *   get:
 *     summary: Get shipping label
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Shipping label retrieved successfully
 */
router.get('/orders/:id/shipping-label', OrderShippingLabelController.getLabel);

/**
 * Order Metadata Routes
 */

/**
 * @swagger
 * /api/v1/orders/:id/metadata:
 *   post:
 *     summary: Set metadata for an order
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Metadata set successfully
 */
router.post('/orders/:id/metadata', OrderMetadataController.setMetadata);

/**
 * @swagger
 * /api/v1/orders/:id/metadata/bulk:
 *   post:
 *     summary: Set multiple metadata entries
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Metadata set successfully
 */
router.post('/orders/:id/metadata/bulk', OrderMetadataController.setMultipleMetadata);

/**
 * @swagger
 * /api/v1/orders/:id/metadata:
 *   get:
 *     summary: Get all metadata for an order
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Metadata retrieved successfully
 */
router.get('/orders/:id/metadata', OrderMetadataController.getMetadata);

/**
 * @swagger
 * /api/v1/orders/:id/metadata/:key:
 *   get:
 *     summary: Get specific metadata key
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Metadata key retrieved successfully
 */
router.get('/orders/:id/metadata/:key', OrderMetadataController.getMetadataKey);

/**
 * @swagger
 * /api/v1/orders/:id/metadata/:key:
 *   delete:
 *     summary: Delete metadata key
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Metadata deleted successfully
 */
router.delete('/orders/:id/metadata/:key', OrderMetadataController.deleteMetadata);

/**
 * Order Gift Message Routes
 */

/**
 * @swagger
 * /api/v1/orders/:id/gift-message:
 *   post:
 *     summary: Set gift message for an order
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Gift message set successfully
 */
router.post('/orders/:id/gift-message', OrderGiftMessageController.setGiftMessage);

/**
 * @swagger
 * /api/v1/orders/:id/gift-message:
 *   get:
 *     summary: Get gift message for an order
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Gift message retrieved successfully
 */
router.get('/orders/:id/gift-message', OrderGiftMessageController.getGiftMessage);

/**
 * @swagger
 * /api/v1/orders/:id/gift-message:
 *   delete:
 *     summary: Delete gift message
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Gift message deleted successfully
 */
router.delete('/orders/:id/gift-message', OrderGiftMessageController.deleteGiftMessage);

/**
 * Abandoned Cart Routes
 */

/**
 * @swagger
 * /api/v1/carts/abandoned:
 *   get:
 *     summary: Get user's abandoned carts
 *     tags: [Carts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Abandoned carts retrieved successfully
 */
router.get('/carts/abandoned', AbandonedCartController.getUserAbandonedCarts);

/**
 * @swagger
 * /api/v1/admin/carts/abandoned/recovery:
 *   get:
 *     summary: Get carts ready for recovery email (admin only)
 *     tags: [Carts, Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Carts for recovery retrieved successfully
 */
router.get('/admin/carts/abandoned/recovery', requireRoles('admin'), AbandonedCartController.getCartsForRecovery);

/**
 * Order Communication Routes
 */

/**
 * @swagger
 * /api/v1/orders/:id/communications:
 *   post:
 *     summary: Create communication record
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Communication created successfully
 */
router.post('/orders/:id/communications', OrderCommunicationController.createCommunication);

/**
 * @swagger
 * /api/v1/orders/:id/communications:
 *   get:
 *     summary: Get communications for an order
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Communications retrieved successfully
 */
router.get('/orders/:id/communications', OrderCommunicationController.getCommunications);

/**
 * @swagger
 * /api/v1/orders/communications/:communicationId/read:
 *   post:
 *     summary: Mark communication as read
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Communication marked as read
 */
router.post('/orders/communications/:communicationId/read', OrderCommunicationController.markAsRead);

/**
 * @swagger
 * /api/v1/orders/:id/communications/unread-count:
 *   get:
 *     summary: Get unread communications count
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Unread count retrieved successfully
 */
router.get('/orders/:id/communications/unread-count', OrderCommunicationController.getUnreadCount);

export default router;

