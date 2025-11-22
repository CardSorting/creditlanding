# Order Flow Improvements - Shopify-Inspired Checkout

## Overview

This document outlines the comprehensive improvements made to the order checkout flow, inspired by Shopify's industry-standard checkout process.

## Key Improvements

### 1. Checkout Session Management

**Backend:**
- Created `CheckoutSessionService` to manage checkout sessions
- Sessions expire after 1 hour
- Sessions track checkout progress through multiple steps
- Automatic cleanup of expired sessions

**Features:**
- Save incomplete checkout progress
- Resume checkout from where user left off
- Prevent duplicate sessions for same design set

**Files:**
- `server/src/domains/orders/services/checkoutSessionService.ts`
- `server/src/domains/orders/types/checkout.ts`
- `server/src/domains/orders/controllers/checkoutController.ts`
- `server/src/domains/orders/dto/checkout.dto.ts`

### 2. Multi-Step Checkout Flow

**Frontend:**
- Three-step checkout process:
  1. **Information**: Variant selection, quantity, shipping details
  2. **Review**: Order summary before final submission
  3. **Confirmation**: Order confirmation page

**Components:**
- `CheckoutProgress`: Visual progress indicator
- `OrderSummary`: Order details summary component
- Improved `OrderDecal`: Multi-step checkout page
- `OrderConfirmation`: Post-order confirmation page

**Files:**
- `src/components/checkout/CheckoutProgress.tsx`
- `src/components/checkout/OrderSummary.tsx`
- `src/pages/OrderDecal.tsx` (completely rewritten)
- `src/pages/OrderConfirmation.tsx`

### 3. Idempotency Key Support

**Backend:**
- Added `idempotency_key` column to `print_orders` table
- Unique constraint on idempotency key
- Prevents duplicate orders from retries or network issues
- Idempotency key can be sent via header or request body

**Implementation:**
- Frontend generates UUID for each checkout attempt
- Backend checks for existing order with same key
- Returns existing order if found (idempotent behavior)

**Files:**
- `server/src/domains/orders/services/orderService.ts`
- `server/src/domains/orders/controllers/orderController.ts`
- `src/pages/OrderDecal.tsx`

### 4. Domain Events for Order Lifecycle

**Backend:**
- Added order-related domain events:
  - `ORDER_CREATED`
  - `ORDER_UPDATED`
  - `ORDER_STATUS_CHANGED`
  - `ORDER_SHIPPED`
  - `ORDER_DELIVERED`
  - `ORDER_CANCELLED`
  - `CHECKOUT_SESSION_CREATED`
  - `CHECKOUT_SESSION_UPDATED`

**Benefits:**
- Decoupled event handling
- Easy to add email notifications, analytics, etc.
- Better observability

**Files:**
- `server/src/shared/events/event-emitter.ts`
- `server/src/domains/orders/services/orderService.ts`

### 5. Enhanced Form Validation

**Frontend:**
- Real-time form validation
- Field-level error messages
- Email format validation
- Required field validation
- Visual error indicators

**Implementation:**
- Client-side validation before submission
- Clear error messages
- Prevents invalid submissions

**Files:**
- `src/pages/OrderDecal.tsx`

### 6. Improved User Experience

**Features:**
- Progress indicators showing checkout steps
- Order summary before final submission
- Clear visual feedback
- Better error handling
- Loading states
- Smooth transitions between steps

**Files:**
- All checkout-related components

## API Endpoints

### Checkout Sessions

- `POST /api/v1/checkout/sessions` - Create checkout session
- `GET /api/v1/checkout/sessions/:id` - Get session by ID
- `GET /api/v1/checkout/sessions/active/:designSetId` - Get active session
- `PATCH /api/v1/checkout/sessions/:id` - Update session
- `DELETE /api/v1/checkout/sessions/:id` - Delete session

### Orders

- `POST /api/v1/orders` - Create order (with idempotency support)
- `GET /api/v1/orders` - List orders
- `GET /api/v1/orders/:id` - Get order by ID
- `POST /api/v1/orders/:id/cancel` - Cancel order (user can cancel pending orders)
- `PATCH /api/v1/orders/:id/status` - Update order status (admin)

### Saved Addresses

- `GET /api/v1/addresses` - Get all saved addresses
- `GET /api/v1/addresses/default` - Get default address
- `GET /api/v1/addresses/:id` - Get address by ID
- `POST /api/v1/addresses` - Create new address
- `PATCH /api/v1/addresses/:id` - Update address
- `DELETE /api/v1/addresses/:id` - Delete address

## Database Schema Changes

### New Table: `checkout_sessions`

```sql
CREATE TABLE checkout_sessions (
  id UUID PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  design_set_id UUID NOT NULL,
  step VARCHAR(20) NOT NULL DEFAULT 'information',
  variant_type VARCHAR(10),
  quantity INTEGER NOT NULL DEFAULT 1,
  shipping_name VARCHAR(255),
  shipping_email VARCHAR(255),
  shipping_address_line1 VARCHAR(255),
  shipping_address_line2 VARCHAR(255),
  shipping_city VARCHAR(100),
  shipping_state VARCHAR(100),
  shipping_postal_code VARCHAR(20),
  shipping_country VARCHAR(100) DEFAULT 'US',
  shipping_phone VARCHAR(20),
  notes TEXT,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### Updated Table: `print_orders`

Added columns:
- `idempotency_key VARCHAR(255)` with unique index
- `order_number VARCHAR(20)` with unique index (human-readable order number)

### New Table: `saved_addresses`

```sql
CREATE TABLE saved_addresses (
  id UUID PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  label VARCHAR(100),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  address_line1 VARCHAR(255) NOT NULL,
  address_line2 VARCHAR(255),
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  country VARCHAR(100) NOT NULL DEFAULT 'US',
  phone VARCHAR(20),
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

## Frontend Services

### Checkout Service

New service for managing checkout sessions:
- `createCheckoutSession()`
- `getCheckoutSession()`
- `getActiveCheckoutSession()`
- `updateCheckoutSession()`
- `deleteCheckoutSession()`

**File:** `src/services/checkout.ts`

## Best Practices Implemented

1. **Idempotency**: Prevents duplicate orders
2. **Session Management**: Saves progress, allows resumption
3. **Multi-step Flow**: Reduces cognitive load, improves UX
4. **Domain Events**: Decoupled architecture, extensible
5. **Form Validation**: Client-side validation before submission
6. **Error Handling**: Clear error messages, retry mechanisms
7. **Progress Indicators**: Visual feedback on checkout progress
8. **Order Summary**: Confirmation before final submission

## Migration Notes

1. The checkout sessions table will be created automatically on server startup
2. The idempotency_key column will be added to print_orders table automatically
3. Existing orders will have NULL idempotency_key (backward compatible)
4. No data migration required

## Additional Improvements (Phase 2)

### 1. Human-Readable Order Numbers

**Backend:**
- Order numbers generated in format: `ORD-YYYY-NNNNNN` (e.g., `ORD-2025-001234`)
- Sequential numbering per year
- Unique constraint on order numbers
- Fallback to timestamp-based numbers if generation fails

**Implementation:**
- `server/src/domains/orders/utils/orderNumberGenerator.ts`
- Automatically generated on order creation
- Displayed in order confirmation and history

### 2. Order History Page

**Frontend:**
- Dedicated page for users to view their order history
- Search functionality (by order number, name, email, design set)
- Status filtering (pending, processing, shipped, delivered, cancelled)
- Order cancellation for pending orders
- Quick view of order details

**Files:**
- `src/pages/OrderHistory.tsx`
- Route: `/orders`

### 3. User Order Cancellation

**Backend:**
- Users can cancel their own pending orders
- Only pending orders can be cancelled
- Emits domain events on cancellation
- Updates order status and sets cancelled_at timestamp

**API:**
- `POST /api/v1/orders/:id/cancel`

**Files:**
- `server/src/domains/orders/services/orderService.ts` (cancelOrder method)
- `server/src/domains/orders/controllers/orderController.ts`

### 4. Saved Shipping Addresses

**Backend:**
- Users can save multiple shipping addresses
- Default address support
- Full CRUD operations for addresses
- Address labels (e.g., "Home", "Work")

**API Endpoints:**
- `GET /api/v1/addresses` - Get all saved addresses
- `GET /api/v1/addresses/default` - Get default address
- `GET /api/v1/addresses/:id` - Get address by ID
- `POST /api/v1/addresses` - Create new address
- `PATCH /api/v1/addresses/:id` - Update address
- `DELETE /api/v1/addresses/:id` - Delete address

**Database:**
- New table: `saved_addresses`
- Indexes on `user_id` and `(user_id, is_default)`

**Files:**
- `server/src/domains/orders/services/savedAddressService.ts`
- `server/src/domains/orders/controllers/savedAddressController.ts`
- `src/services/savedAddresses.ts`

## Additional Improvements (Phase 3)

### 1. Order Status Timeline/History

**Backend:**
- Complete audit trail of order status changes
- Tracks who performed each status change
- Stores notes and tracking numbers with each status change
- Automatic history creation on order events

**Database:**
- New table: `order_status_history`
- Tracks: status, previous_status, notes, tracking_number, performed_by, timestamps

**Files:**
- `server/src/domains/orders/services/orderStatusHistoryService.ts`
- Integrated into `orderService.ts` for automatic tracking

### 2. Order Notes/Communication System

**Backend:**
- Customers and admins can add notes to orders
- Internal notes (admin-only visibility)
- Customer notes (visible to both)
- System notes (automatic)
- Note deletion (by creator or admin)

**Database:**
- New table: `order_notes`
- Fields: order_id, user_id, note_type, content, is_internal, timestamps

**API:**
- `GET /api/v1/orders/:id/tracking` - Get order with history and notes
- `POST /api/v1/orders/:id/notes` - Add note to order
- `DELETE /api/v1/orders/:id/notes/:noteId` - Delete note

**Files:**
- `server/src/domains/orders/services/orderNotesService.ts`
- `server/src/domains/orders/controllers/orderTrackingController.ts`

### 3. Order Tracking Page

**Frontend:**
- Dedicated order tracking page at `/orders/:orderId/tracking`
- Visual status timeline with icons
- Order notes/communication interface
- Add and delete notes
- Real-time order status updates
- Tracking number display

**Features:**
- Status timeline visualization
- Note management (add, view, delete)
- Role-based note visibility
- Responsive design

**Files:**
- `src/pages/OrderTracking.tsx`
- Route: `/orders/:orderId/tracking`

### 4. Address Validation

**Backend:**
- Basic address format validation
- US-specific validation (state codes, ZIP format)
- Address normalization (capitalization, trimming)
- Extensible for external API integration (Google Maps, SmartyStreets, etc.)

**Features:**
- Format validation
- Postal code validation
- State code validation (US)
- Address normalization
- Error reporting

**Files:**
- `server/src/domains/orders/utils/addressValidator.ts`

### 5. Enhanced Order Tracking Integration

**Features:**
- Status history automatically tracked
- Tracking numbers stored with status changes
- Performed-by tracking (user or system)
- Complete audit trail
- Timeline visualization

## Database Schema Updates

### New Table: `order_status_history`

```sql
CREATE TABLE order_status_history (
  id UUID PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL,
  previous_status VARCHAR(20),
  notes TEXT,
  tracking_number VARCHAR(100),
  performed_by VARCHAR(255), -- user_id or 'system'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

### New Table: `order_notes`

```sql
CREATE TABLE order_notes (
  id UUID PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES print_orders(id) ON DELETE CASCADE,
  user_id VARCHAR(255) NOT NULL,
  note_type VARCHAR(20) NOT NULL DEFAULT 'customer',
  content TEXT NOT NULL,
  is_internal BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
```

## API Endpoints (Updated)

### Order Tracking

- `GET /api/v1/orders/:id/tracking` - Get order tracking with history and notes
- `POST /api/v1/orders/:id/notes` - Add note to order
- `DELETE /api/v1/orders/:id/notes/:noteId` - Delete order note

### Order Analytics (Admin Only)

- `GET /api/v1/admin/orders/analytics` - Get comprehensive analytics
- `GET /api/v1/admin/orders/trends?days=30` - Get order trends

### Order Export (Admin Only)

- `GET /api/v1/admin/orders/export?format=csv|json` - Export orders

### Bulk Operations (Admin Only)

- `POST /api/v1/admin/orders/bulk` - Execute bulk operation

## Additional Improvements (Phase 5)

### 1. Order Analytics & Reporting

**Backend:**
- Comprehensive order analytics
- Orders by status, month, day
- Top design sets by order count
- Fulfillment rate calculation
- Average fulfillment time
- Cancellation rate
- Order trends over time

**Features:**
- Filterable by date range, status, user
- Monthly and daily breakdowns
- Performance metrics
- Design set popularity tracking

**Files:**
- `server/src/domains/orders/services/orderAnalyticsService.ts`
- `server/src/domains/orders/controllers/orderAnalyticsController.ts`

### 2. Order Export Functionality

**Backend:**
- Export orders to CSV or JSON
- Filterable exports
- Includes all order data
- Proper CSV escaping
- Formatted JSON output

**Features:**
- CSV format for spreadsheet import
- JSON format for API integration
- Filterable by status, user, date range
- Downloadable files with proper headers

**Files:**
- `server/src/domains/orders/services/orderExportService.ts`
- `server/src/domains/orders/controllers/orderExportController.ts`

### 3. Bulk Order Operations

**Backend:**
- Bulk status updates
- Bulk tag operations (add/remove)
- Bulk order deletion (pending/cancelled only)
- Transaction-safe operations
- Detailed success/failure reporting

**Operations:**
- `update_status` - Update status for multiple orders
- `add_tags` - Add tags to multiple orders
- `remove_tags` - Remove tags from multiple orders
- `delete` - Delete multiple orders (pending/cancelled only)

**Features:**
- Maximum 1000 orders per operation
- Individual error tracking
- Success/failure counts
- Automatic status history creation

**Files:**
- `server/src/domains/orders/services/orderBulkService.ts`
- `server/src/domains/orders/controllers/orderBulkController.ts`

### 4. Order Webhooks System

**Backend:**
- Webhook registration and management
- Event-driven webhook delivery
- Webhook signing for security
- Active/inactive webhook management
- Automatic listener setup

**Webhook Events:**
- `order.created`
- `order.updated`
- `order.status_changed`
- `order.shipped`
- `order.delivered`
- `order.cancelled`
- `order.fulfilled`

**Features:**
- Multiple webhooks per event
- Webhook secret for signing
- Automatic retry on failure
- Event payload signing
- Webhook management (CRUD)

**Database:**
- New table: `order_webhooks`

**Files:**
- `server/src/domains/orders/services/orderWebhookService.ts`

## Future Enhancements

Potential future improvements:
- Email notifications on order events
- External address validation API integration (Google Maps, SmartyStreets)
- Shipping rate calculation
- Payment integration (if needed)
- Integration of saved addresses into checkout flow
- Order line items structure ✅
- Real-time order status updates via WebSocket
- Order analytics and reporting ✅
- Export order data (CSV, JSON) ✅
- Bulk order operations ✅
- Order webhooks system ✅
- Order discounts and coupons ✅
- Order returns and refunds ✅
- Order notifications (email templates) ✅
- Enhanced order search ✅
- Order archiving ✅
- Order risk analysis ✅
- Order invoices/PDF generation ✅
- Order shipping labels ✅
- Order custom fields/metadata ✅
- Order gift messages ✅
- Abandoned cart recovery ✅
- Customer communication history ✅

## Testing Recommendations

1. Test checkout session creation and updates
2. Test idempotency key handling
3. Test multi-step flow navigation
4. Test form validation
5. Test order creation with checkout session
6. Test expired session handling
7. Test domain event emission

