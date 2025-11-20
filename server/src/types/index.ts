// Core domain types
export interface Creator {
  username: string;
  fullName: string;
  avatar: string;
  bio: string;
  totalEarnings: number;
  totalDesigns: number;
  totalSales: number;
  joinedDate: string;
  specialty: string;
  verified?: boolean;
}

export interface SkinDesign {
  id: string;
  name: string;
  creator: string;
  creatorAvatar?: string;
  creatorFullName?: string;
  creatorEarnings?: number;
  mood: string;
  colors: string[];
  likes: number;
  sales?: number;
  remixes?: number;
  featured?: boolean;
  trending?: boolean;
  price?: number;
  category?: string;
  description?: string;
}

export interface Testimonial {
  name: string;
  role: string;
  company: string;
  avatar: string;
  earnings: string;
  text: string;
  rating: number;
  verified: boolean;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: number | null;
  custom?: boolean;
  features: string[];
  royaltyRate: number;
}

// API Response types
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface PaginationResult<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp?: string;
}

// Query parameter types
export interface PaginationQuery {
  page?: string;
  limit?: string;
}

export interface CreatorQuery extends PaginationQuery {
  verified?: string;
  sort?: 'earnings' | 'designs' | 'sales' | 'recent';
  search?: string;
}

export interface DesignQuery extends PaginationQuery {
  category?: string;
  featured?: string;
  trending?: string;
  creator?: string;
  sort?: 'popular' | 'sales' | 'price' | 'recent';
  search?: string;
}

export interface TestimonialQuery {
  limit?: string;
  verified?: string;
}

// Contact form types
export interface ContactFormData {
  name: string;
  email: string;
  subject?: string;
  message: string;
}
