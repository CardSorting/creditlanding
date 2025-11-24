/**
 * Order types and interfaces
 */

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
  shipped_at?: Date | null;
  delivered_at?: Date | null;
  created_at: Date;
  updated_at: Date;
  cancelled_at?: Date | null;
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
  idempotencyKey?: string; // Prevent duplicate orders
  checkoutSessionId?: string; // Optional checkout session ID
}

export interface UpdateOrderStatusInput {
  status: OrderStatus;
  adminNotes?: string;
  trackingNumber?: string;
}

export interface OrderQuery {
  userId?: string;
  status?: OrderStatus;
  limit?: number;
  offset?: number;
  sortBy?: 'created_at' | 'updated_at' | 'status';
  sortOrder?: 'asc' | 'desc';
  includeArchived?: boolean;
}

export interface OrderWithDesignSet extends PrintOrder {
  design_set_name?: string;
  design_set_preview_url?: string;
}

