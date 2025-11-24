/**
 * Checkout Session Types
 * Inspired by Shopify's checkout flow
 */

export type CheckoutStep = 'information' | 'review' | 'confirmation';

export interface CheckoutSession {
  id: string;
  user_id: string;
  design_set_id: string;
  step: CheckoutStep;
  variant_type: 'alpha' | 'beta' | 'both';
  quantity: number;
  shipping_name?: string;
  shipping_email?: string;
  shipping_address_line1?: string;
  shipping_address_line2?: string;
  shipping_city?: string;
  shipping_state?: string;
  shipping_postal_code?: string;
  shipping_country?: string;
  shipping_phone?: string;
  notes?: string;
  expires_at: Date;
  created_at: Date;
  updated_at: Date;
}

export interface CreateCheckoutSessionInput {
  designSetId: string;
  variantType: 'alpha' | 'beta' | 'both';
  quantity?: number;
}

export interface UpdateCheckoutSessionInput {
  step?: CheckoutStep;
  variantType?: 'alpha' | 'beta' | 'both';
  quantity?: number;
  shippingName?: string;
  shippingEmail?: string;
  shippingAddressLine1?: string;
  shippingAddressLine2?: string;
  shippingCity?: string;
  shippingState?: string;
  shippingPostalCode?: string;
  shippingCountry?: string;
  shippingPhone?: string;
  notes?: string;
}

export interface OrderDraft {
  id: string;
  user_id: string;
  design_set_id: string;
  variant_type: 'alpha' | 'beta' | 'both';
  quantity: number;
  shipping_name?: string;
  shipping_email?: string;
  shipping_address_line1?: string;
  shipping_address_line2?: string;
  shipping_city?: string;
  shipping_state?: string;
  shipping_postal_code?: string;
  shipping_country?: string;
  shipping_phone?: string;
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

