/**
 * Frontend service for managing print orders
 */

import { apiPost, apiGet, apiPatch, apiDelete, ApiRequestOptions } from '../utils/api';
import { getAuthToken } from '../utils/auth';

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type VariantType = 'alpha' | 'beta' | 'both';

export interface PrintOrder {
  id: string;
  order_number?: string | null; // Human-readable order number (e.g., ORD-2025-001234)
  user_id: string;
  design_set_id: string;
  status: OrderStatus;
  shipping_name: string;
  shipping_email: string;
  shipping_address_line1: string;
  shipping_address_line2?: string | null;
  shipping_city: string;
  shipping_state: string;
  shipping_postal_code: string;
  shipping_country: string;
  shipping_phone?: string | null;
  quantity: number;
  variant_type: VariantType;
  notes?: string | null;
  admin_notes?: string | null;
  tracking_number?: string | null;
  shipped_at?: string | null;
  delivered_at?: string | null;
  created_at: string;
  updated_at: string;
  cancelled_at?: string | null;
  design_set_name?: string;
  design_set_preview_url?: string;
}

export interface CreatePrintOrderInput {
  designSetId: string;
  shippingName: string;
  shippingEmail: string;
  shippingAddressLine1: string;
  shippingAddressLine2?: string;
  shippingCity: string;
  shippingState: string;
  shippingPostalCode: string;
  shippingCountry?: string;
  shippingPhone?: string;
  quantity?: number;
  variantType: VariantType;
  notes?: string;
  checkoutSessionId?: string; // Optional checkout session ID
}

export interface UpdateOrderStatusInput {
  status: OrderStatus;
  adminNotes?: string;
  trackingNumber?: string;
}

export interface OrdersResponse {
  orders: PrintOrder[];
  total: number;
}

export interface OrderStats {
  total: number;
  pending: number;
  processing: number;
  shipped: number;
  delivered: number;
  cancelled: number;
}

/**
 * Create a new print order
 */
export const createPrintOrder = async (
  input: CreatePrintOrderInput,
  options?: ApiRequestOptions
): Promise<PrintOrder> => {
  return apiPost<PrintOrder>('/api/v1/orders', input, options);
};

/**
 * Get orders (user's own orders, or all orders for admin)
 * For admin users, can filter by userId to get orders for a specific user
 */
export const getOrders = async (
  params?: {
    status?: OrderStatus;
    limit?: number;
    offset?: number;
    sortBy?: 'created_at' | 'updated_at' | 'status';
    sortOrder?: 'asc' | 'desc';
    userId?: string; // Admin-only: filter orders by specific user ID
  },
  options?: ApiRequestOptions
): Promise<OrdersResponse> => {
  const queryParams = new URLSearchParams();
  if (params?.status) {
    queryParams.append('status', params.status);
  }
  if (params?.limit) {
    queryParams.append('limit', params.limit.toString());
  }
  if (params?.offset) {
    queryParams.append('offset', params.offset.toString());
  }
  if (params?.sortBy) {
    queryParams.append('sortBy', params.sortBy);
  }
  if (params?.sortOrder) {
    queryParams.append('sortOrder', params.sortOrder);
  }
  if (params?.userId) {
    queryParams.append('userId', params.userId);
  }

  const queryString = queryParams.toString();
  const endpoint = `/api/v1/orders${queryString ? `?${queryString}` : ''}`;

  return apiGet<OrdersResponse>(endpoint, options);
};

/**
 * Get a single order by ID
 */
export const getOrderById = async (
  orderId: string,
  options?: ApiRequestOptions
): Promise<PrintOrder> => {
  return apiGet<PrintOrder>(`/api/v1/orders/${orderId}`, options);
};

/**
 * Update order status (admin only)
 */
export const updateOrderStatus = async (
  orderId: string,
  input: UpdateOrderStatusInput,
  options?: ApiRequestOptions
): Promise<PrintOrder> => {
  return apiPatch<PrintOrder>(`/api/v1/orders/${orderId}/status`, input, options);
};

/**
 * Get order statistics (admin only)
 */
export const getOrderStats = async (
  options?: ApiRequestOptions
): Promise<OrderStats> => {
  return apiGet<OrderStats>('/api/v1/admin/orders/stats', options);
};

/**
 * Cancel an order (user can cancel their own pending orders)
 */
export const cancelOrder = async (
  orderId: string,
  options?: ApiRequestOptions
): Promise<PrintOrder> => {
  return apiPost<PrintOrder>(`/api/v1/orders/${orderId}/cancel`, {}, options);
};

// ==================== Enhanced Search & Filtering ====================

export interface SearchFilters {
  searchTerm?: string;
  orderNumber?: string;
  email?: string;
  tags?: string[];
  dateFrom?: string;
  dateTo?: string;
  minQuantity?: number;
  maxQuantity?: number;
  status?: OrderStatus;
  limit?: number;
  offset?: number;
}

export const searchOrders = async (
  filters: SearchFilters,
  options?: ApiRequestOptions
): Promise<OrdersResponse> => {
  const queryParams = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      if (Array.isArray(value)) {
        queryParams.append(key, value.join(','));
      } else {
        queryParams.append(key, String(value));
      }
    }
  });
  
  return apiGet<OrdersResponse>(`/api/v1/orders/search?${queryParams.toString()}`, options);
};

// ==================== Analytics & Reporting ====================

export interface OrderAnalytics {
  totalOrders: number;
  totalRevenue: number;
  averageOrderValue: number;
  ordersByStatus: Record<OrderStatus, number>;
  ordersByMonth: Array<{ month: string; count: number; revenue: number }>;
  ordersByDay: Array<{ day: string; count: number }>;
  topDesignSets: Array<{ designSetId: string; designSetName: string; orderCount: number }>;
  fulfillmentRate: number;
  averageFulfillmentTime: number;
  cancellationRate: number;
}

export const getOrderAnalytics = async (
  filters?: { startDate?: string; endDate?: string; status?: OrderStatus },
  options?: ApiRequestOptions
): Promise<OrderAnalytics> => {
  const queryParams = new URLSearchParams();
  if (filters?.startDate) queryParams.append('startDate', filters.startDate);
  if (filters?.endDate) queryParams.append('endDate', filters.endDate);
  if (filters?.status) queryParams.append('status', filters.status);
  
  return apiGet<OrderAnalytics>(`/api/v1/admin/orders/analytics?${queryParams.toString()}`, options);
};

export interface OrderTrends {
  trends: Array<{
    date: string;
    count: number;
    revenue: number;
  }>;
}

export const getOrderTrends = async (
  days?: number,
  options?: ApiRequestOptions
): Promise<OrderTrends> => {
  const queryParams = new URLSearchParams();
  if (days) queryParams.append('days', days.toString());
  
  return apiGet<OrderTrends>(`/api/v1/admin/orders/trends?${queryParams.toString()}`, options);
};

// ==================== Bulk Operations ====================

export interface BulkOperation {
  operation: 'update_status' | 'add_tags' | 'remove_tags' | 'delete';
  orderIds: string[];
  params?: {
    status?: OrderStatus;
    tags?: string[];
  };
}

export interface BulkOperationResult {
  success: number;
  failed: number;
  errors: Array<{ orderId: string; error: string }>;
}

export const executeBulkOperation = async (
  operation: BulkOperation,
  options?: ApiRequestOptions
): Promise<BulkOperationResult> => {
  return apiPost<BulkOperationResult>('/api/v1/admin/orders/bulk', operation, options);
};

// ==================== Export ====================

export const exportOrders = async (
  format: 'csv' | 'json',
  filters?: SearchFilters,
  _options?: ApiRequestOptions
): Promise<Blob> => {
  const queryParams = new URLSearchParams();
  queryParams.append('format', format);
  Object.entries(filters || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      if (Array.isArray(value)) {
        queryParams.append(key, value.join(','));
      } else {
        queryParams.append(key, String(value));
      }
    }
  });
  
  const token = await getAuthToken();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000';
  const response = await fetch(`${apiUrl}/api/v1/admin/orders/export?${queryParams.toString()}`, {
    method: 'GET',
    headers: {
      ...(token && { 'Authorization': `Bearer ${token}` }),
    },
    credentials: 'include', // Include cookies for Stack Auth
  });
  
  if (!response.ok) {
    throw new Error('Failed to export orders');
  }
  
  return response.blob();
};

// ==================== Order Tracking & History ====================

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  status: OrderStatus;
  previous_status: OrderStatus | null;
  notes: string | null;
  tracking_number: string | null;
  performed_by: string;
  created_at: string;
}

export interface OrderNote {
  id: string;
  order_id: string;
  user_id: string;
  note_type: 'customer' | 'admin' | 'system';
  content: string;
  is_internal: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrderTracking {
  order: PrintOrder;
  statusHistory: OrderStatusHistory[];
  notes: OrderNote[];
}

export const getOrderTracking = async (
  orderId: string,
  options?: ApiRequestOptions
): Promise<OrderTracking> => {
  return apiGet<OrderTracking>(`/api/v1/orders/${orderId}/tracking`, options);
};

export interface CreateOrderNoteInput {
  content: string;
  noteType?: 'customer' | 'admin' | 'system';
  isInternal?: boolean;
}

export const addOrderNote = async (
  orderId: string,
  input: CreateOrderNoteInput,
  options?: ApiRequestOptions
): Promise<OrderNote> => {
  return apiPost<OrderNote>(`/api/v1/orders/${orderId}/notes`, input, options);
};

export const deleteOrderNote = async (
  orderId: string,
  noteId: string,
  options?: ApiRequestOptions
): Promise<void> => {
  return apiDelete<void>(`/api/v1/orders/${orderId}/notes/${noteId}`, options);
};

// ==================== Returns & Refunds ====================

export interface OrderReturn {
  id: string;
  order_id: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  reason: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export const getOrderReturns = async (
  orderId: string,
  options?: ApiRequestOptions
): Promise<OrderReturn[]> => {
  return apiGet<OrderReturn[]>(`/api/v1/orders/${orderId}/returns`, options);
};

export interface CreateReturnInput {
  reason: string;
  notes?: string;
}

export const createReturn = async (
  orderId: string,
  input: CreateReturnInput,
  options?: ApiRequestOptions
): Promise<OrderReturn> => {
  return apiPost<OrderReturn>(`/api/v1/orders/${orderId}/returns`, input, options);
};

export interface UpdateReturnInput {
  status: 'approved' | 'rejected';
  notes?: string;
}

export const updateReturn = async (
  returnId: string,
  input: UpdateReturnInput,
  options?: ApiRequestOptions
): Promise<OrderReturn> => {
  return apiPatch<OrderReturn>(`/api/v1/orders/returns/${returnId}`, input, options);
};

export const cancelReturn = async (
  returnId: string,
  options?: ApiRequestOptions
): Promise<OrderReturn> => {
  return apiPost<OrderReturn>(`/api/v1/orders/returns/${returnId}/cancel`, {}, options);
};

// ==================== Invoices & Labels ====================

export const getOrderInvoiceHTML = async (
  orderId: string,
  options?: ApiRequestOptions
): Promise<string> => {
  return apiGet<string>(`/api/v1/orders/${orderId}/invoice/html`, options);
};

export const getOrderInvoicePDF = async (
  orderId: string,
  _options?: ApiRequestOptions
): Promise<Blob> => {
  const token = await getAuthToken();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000';
  const response = await fetch(`${apiUrl}/api/v1/orders/${orderId}/invoice/pdf`, {
    method: 'GET',
    headers: {
      ...(token && { 'Authorization': `Bearer ${token}` }),
    },
    credentials: 'include', // Include cookies for Stack Auth
  });
  
  if (!response.ok) {
    throw new Error('Failed to get invoice PDF');
  }
  
  return response.blob();
};

export const getOrderPackingListHTML = async (
  orderId: string,
  options?: ApiRequestOptions
): Promise<string> => {
  return apiGet<string>(`/api/v1/orders/${orderId}/packing-list/html`, options);
};

export const getOrderPackingListPDF = async (
  orderId: string,
  _options?: ApiRequestOptions
): Promise<Blob> => {
  const token = await getAuthToken();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000';
  const response = await fetch(`${apiUrl}/api/v1/orders/${orderId}/packing-list/pdf`, {
    method: 'GET',
    headers: {
      ...(token && { 'Authorization': `Bearer ${token}` }),
    },
    credentials: 'include', // Include cookies for Stack Auth
  });
  
  if (!response.ok) {
    throw new Error('Failed to get packing list document');
  }
  
  // Backend returns HTML content, create blob with text/html type
  const htmlText = await response.text();
  return new Blob([htmlText], { type: 'text/html; charset=utf-8' });
};

export const getOrderReceiptHTML = async (
  orderId: string,
  options?: ApiRequestOptions
): Promise<string> => {
  return apiGet<string>(`/api/v1/orders/${orderId}/receipt/html`, options);
};

export const getOrderReceiptPDF = async (
  orderId: string,
  _options?: ApiRequestOptions
): Promise<Blob> => {
  const token = await getAuthToken();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || process.env.VITE_API_URL || 'http://localhost:3000';
  const response = await fetch(`${apiUrl}/api/v1/orders/${orderId}/receipt/pdf`, {
    method: 'GET',
    headers: {
      ...(token && { 'Authorization': `Bearer ${token}` }),
    },
    credentials: 'include', // Include cookies for Stack Auth
  });
  
  if (!response.ok) {
    throw new Error('Failed to get receipt document');
  }
  
  // Backend returns HTML content, create blob with text/html type
  const htmlText = await response.text();
  return new Blob([htmlText], { type: 'text/html; charset=utf-8' });
};

export interface GenerateShippingLabelInput {
  carrier: string;
  service: string;
  weight?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
}

export const generateShippingLabel = async (
  orderId: string,
  input: GenerateShippingLabelInput,
  options?: ApiRequestOptions
): Promise<{ labelUrl: string; trackingNumber: string }> => {
  return apiPost<{ labelUrl: string; trackingNumber: string }>(`/api/v1/admin/orders/${orderId}/shipping-label`, input, options);
};

export const getShippingLabel = async (
  orderId: string,
  options?: ApiRequestOptions
): Promise<{ labelUrl: string; trackingNumber: string }> => {
  return apiGet<{ labelUrl: string; trackingNumber: string }>(`/api/v1/orders/${orderId}/shipping-label`, options);
};

// ==================== Metadata & Custom Fields ====================

export interface OrderMetadata {
  [key: string]: string | number | boolean;
}

export const setOrderMetadata = async (
  orderId: string,
  key: string,
  value: string | number | boolean,
  options?: ApiRequestOptions
): Promise<void> => {
  return apiPost<void>(`/api/v1/orders/${orderId}/metadata`, { key, value }, options);
};

export const setOrderMetadataBulk = async (
  orderId: string,
  metadata: OrderMetadata,
  options?: ApiRequestOptions
): Promise<void> => {
  return apiPost<void>(`/api/v1/orders/${orderId}/metadata/bulk`, metadata, options);
};

export const getOrderMetadata = async (
  orderId: string,
  options?: ApiRequestOptions
): Promise<OrderMetadata> => {
  return apiGet<OrderMetadata>(`/api/v1/orders/${orderId}/metadata`, options);
};

export const getOrderMetadataByKey = async (
  orderId: string,
  key: string,
  options?: ApiRequestOptions
): Promise<string | number | boolean> => {
  return apiGet<string | number | boolean>(`/api/v1/orders/${orderId}/metadata/${key}`, options);
};

export const deleteOrderMetadata = async (
  orderId: string,
  key: string,
  options?: ApiRequestOptions
): Promise<void> => {
  return apiDelete<void>(`/api/v1/orders/${orderId}/metadata/${key}`, options);
};

// ==================== Gift Messages ====================

export interface GiftMessage {
  id: string;
  order_id: string;
  message: string;
  from_name?: string;
  created_at: string;
}

export const setGiftMessage = async (
  orderId: string,
  message: string,
  fromName?: string,
  options?: ApiRequestOptions
): Promise<GiftMessage> => {
  return apiPost<GiftMessage>(`/api/v1/orders/${orderId}/gift-message`, { message, fromName }, options);
};

export const getGiftMessage = async (
  orderId: string,
  options?: ApiRequestOptions
): Promise<GiftMessage | null> => {
  return apiGet<GiftMessage | null>(`/api/v1/orders/${orderId}/gift-message`, options);
};

export const deleteGiftMessage = async (
  orderId: string,
  options?: ApiRequestOptions
): Promise<void> => {
  return apiDelete<void>(`/api/v1/orders/${orderId}/gift-message`, options);
};

// ==================== Communication ====================

export interface OrderCommunication {
  id: string;
  order_id: string;
  type: 'email' | 'sms' | 'phone' | 'chat';
  subject?: string;
  content: string;
  direction: 'inbound' | 'outbound';
  is_read: boolean;
  created_at: string;
}

export const createCommunication = async (
  orderId: string,
  input: {
    type: 'email' | 'sms' | 'phone' | 'chat';
    subject?: string;
    content: string;
    direction: 'inbound' | 'outbound';
  },
  options?: ApiRequestOptions
): Promise<OrderCommunication> => {
  return apiPost<OrderCommunication>(`/api/v1/orders/${orderId}/communications`, input, options);
};

export const getOrderCommunications = async (
  orderId: string,
  options?: ApiRequestOptions
): Promise<OrderCommunication[]> => {
  return apiGet<OrderCommunication[]>(`/api/v1/orders/${orderId}/communications`, options);
};

export const markCommunicationAsRead = async (
  communicationId: string,
  options?: ApiRequestOptions
): Promise<void> => {
  return apiPost<void>(`/api/v1/orders/communications/${communicationId}/read`, {}, options);
};

export const getUnreadCount = async (
  orderId: string,
  options?: ApiRequestOptions
): Promise<{ count: number }> => {
  return apiGet<{ count: number }>(`/api/v1/orders/${orderId}/communications/unread-count`, options);
};

