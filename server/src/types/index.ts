// Data types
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
  createdAt?: string;
  updatedAt?: string;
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

export interface ContactFormData {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

// API types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
  details?: Record<string, unknown> | unknown[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext?: boolean;
  hasPrev?: boolean;
}

export interface PaginationResult<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
  offset?: string;
}

export interface CreatorQuery {
  search?: string;
  verified?: boolean | string;
  specialty?: string;
  sort?: string;
  page?: number | string;
  limit?: number | string;
}

export interface DesignQuery {
  search?: string;
  creator?: string;
  category?: string;
  featured?: boolean | string;
  trending?: boolean | string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number | string;
  limit?: number | string;
}

export interface KnowledgeBaseArticle {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string;
  category: string;
  tags: string[];
  author: string;
  createdAt: string;
  updatedAt: string;
  lastModified: string;
  viewCount: number;
  featured: boolean;
  published: boolean;
  readingTime?: number;
  relatedArticles?: string[]; // Array of article IDs
  searchContent?: string; // Preprocessed content for search
}

// Categories for knowledge base organization
export interface KnowledgeBaseCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  color?: string;
  articleCount: number;
  order: number;
}

// Search result type
export interface ArticleSearchResult {
  article: KnowledgeBaseArticle;
  relevance: number;
  highlights: string[];
}
