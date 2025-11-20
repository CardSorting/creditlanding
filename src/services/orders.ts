/**
 * Frontend service for managing print orders
 */

import { apiPost, apiGet, apiPatch, ApiRequestOptions } from '../utils/api';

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
 */
export const getOrders = async (
  params?: {
    status?: OrderStatus;
    limit?: number;
    offset?: number;
    sortBy?: 'created_at' | 'updated_at' | 'status';
    sortOrder?: 'asc' | 'desc';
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

