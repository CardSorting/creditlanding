import { apiGet } from '../utils/api';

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
  relatedArticles?: string[];
}

export interface KnowledgeBaseCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  color?: string;
  articleCount: number;
  order: number;
}

export interface ArticleSearchResult {
  article: KnowledgeBaseArticle;
  relevance: number;
  highlights: string[];
}

export interface ArticlesResponse {
  data: KnowledgeBaseArticle[];
  count: number;
}

export interface CategoriesResponse {
  data: KnowledgeBaseCategory[];
  count: number;
}

export interface SearchResponse {
  data: ArticleSearchResult[];
  count: number;
}

/**
 * Get all articles
 */
export const getArticles = async (category?: string, featured?: boolean): Promise<KnowledgeBaseArticle[]> => {
  const params = new URLSearchParams();
  if (category) params.append('category', category);
  if (featured !== undefined) params.append('featured', featured.toString());
  
  const query = params.toString();
  const endpoint = `/api/knowledge-base/articles${query ? `?${query}` : ''}`;
  
  const response = await apiGet<ArticlesResponse>(endpoint, { skipAuth: true });
  return response.data || [];
};

/**
 * Get article by ID or slug
 */
export const getArticle = async (idOrSlug: string): Promise<KnowledgeBaseArticle | null> => {
  try {
    const response = await apiGet<{ data: KnowledgeBaseArticle }>(`/api/knowledge-base/articles/${idOrSlug}`, { skipAuth: true });
    return response.data || null;
  } catch (error) {
    console.error('Failed to fetch article:', error);
    return null;
  }
};

/**
 * Get related articles
 */
export const getRelatedArticles = async (articleId: string, limit: number = 3): Promise<KnowledgeBaseArticle[]> => {
  try {
    const response = await apiGet<ArticlesResponse>(`/api/knowledge-base/articles/${articleId}/related?limit=${limit}`, { skipAuth: true });
    return response.data || [];
  } catch (error) {
    console.error('Failed to fetch related articles:', error);
    return [];
  }
};

/**
 * Get all categories
 */
export const getCategories = async (): Promise<KnowledgeBaseCategory[]> => {
  try {
    const response = await apiGet<CategoriesResponse>('/api/knowledge-base/categories', { skipAuth: true });
    return response.data || [];
  } catch (error) {
    console.error('Failed to fetch categories:', error);
    return [];
  }
};

/**
 * Get category by ID
 */
export const getCategory = async (id: string): Promise<KnowledgeBaseCategory | null> => {
  try {
    const response = await apiGet<{ data: KnowledgeBaseCategory }>(`/api/knowledge-base/categories/${id}`, { skipAuth: true });
    return response.data || null;
  } catch (error) {
    console.error('Failed to fetch category:', error);
    return null;
  }
};

/**
 * Search articles
 */
export const searchArticles = async (query: string, limit: number = 20): Promise<ArticleSearchResult[]> => {
  if (!query.trim()) return [];
  
  try {
    const response = await apiGet<SearchResponse>(`/api/knowledge-base/search?q=${encodeURIComponent(query)}&limit=${limit}`, { skipAuth: true });
    return response.data || [];
  } catch (error) {
    console.error('Failed to search articles:', error);
    return [];
  }
};

/**
 * Get popular articles
 */
export const getPopularArticles = async (limit: number = 4): Promise<KnowledgeBaseArticle[]> => {
  try {
    const response = await apiGet<ArticlesResponse>(`/api/knowledge-base/articles/popular?limit=${limit}`, { skipAuth: true });
    return response.data || [];
  } catch (error) {
    console.error('Failed to fetch popular articles:', error);
    return [];
  }
};

