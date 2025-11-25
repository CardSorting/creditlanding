import { apiGet } from '../utils/api';
import { fallbackArticles, fallbackCategories, isNetworkError } from './knowledgeBaseFallback';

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
  const endpoint = `/api/v1/knowledge-base/articles${query ? `?${query}` : ''}`;
  
  const response = await apiGet<ArticlesResponse>(endpoint, { skipAuth: true });
  return response.data || [];
};

/**
 * Get article by ID or slug
 */
export const getArticle = async (idOrSlug: string): Promise<KnowledgeBaseArticle | null> => {
  try {
    const response = await apiGet<{ data: KnowledgeBaseArticle }>(`/api/v1/knowledge-base/articles/${idOrSlug}`, { skipAuth: true });
    return response.data || null;
  } catch (error) {
    console.warn('Failed to fetch article from API, trying fallback data:', error);
    // Use fallback data if network error (backend not available)
    if (isNetworkError(error)) {
      const article = fallbackArticles.find(a => a.id === idOrSlug || a.slug === idOrSlug);
      return article && article.published ? article : null;
    }
    return null;
  }
};

/**
 * Get related articles
 */
export const getRelatedArticles = async (articleId: string, limit: number = 3): Promise<KnowledgeBaseArticle[]> => {
  try {
    const response = await apiGet<ArticlesResponse>(`/api/v1/knowledge-base/articles/${articleId}/related?limit=${limit}`, { skipAuth: true });
    return response.data || [];
  } catch (error) {
    console.warn('Failed to fetch related articles from API, using fallback data:', error);
    // Use fallback data if network error (backend not available)
    if (isNetworkError(error)) {
      const article = fallbackArticles.find(a => a.id === articleId);
      if (article && article.relatedArticles) {
        const related = fallbackArticles
          .filter(a => article.relatedArticles?.includes(a.id) && a.published && a.id !== articleId)
          .slice(0, limit);
        
        // If not enough related, add articles from same category
        if (related.length < limit) {
          const sameCategory = fallbackArticles
            .filter(a => a.category === article.category && a.published && a.id !== articleId && !article.relatedArticles?.includes(a.id))
            .slice(0, limit - related.length);
          related.push(...sameCategory);
        }
        
        return related;
      }
    }
    return [];
  }
};

/**
 * Get all categories
 */
export const getCategories = async (): Promise<KnowledgeBaseCategory[]> => {
  try {
    const response = await apiGet<CategoriesResponse>('/api/v1/knowledge-base/categories', { skipAuth: true });
    return response.data || [];
  } catch (error) {
    console.warn('Failed to fetch categories from API, using fallback data:', error);
    // Use fallback data if network error (backend not available)
    if (isNetworkError(error)) {
      return fallbackCategories;
    }
    return [];
  }
};

/**
 * Get category by ID
 */
export const getCategory = async (id: string): Promise<KnowledgeBaseCategory | null> => {
  try {
    const response = await apiGet<{ data: KnowledgeBaseCategory }>(`/api/v1/knowledge-base/categories/${id}`, { skipAuth: true });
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
    const response = await apiGet<SearchResponse>(`/api/v1/knowledge-base/search?q=${encodeURIComponent(query)}&limit=${limit}`, { skipAuth: true });
    return response.data || [];
  } catch (error) {
    console.warn('Failed to search articles from API, using fallback search:', error);
    // Use fallback search if network error (backend not available)
    if (isNetworkError(error)) {
      const searchTerms = query.toLowerCase().split(/\s+/);
      const results: ArticleSearchResult[] = [];
      
      for (const article of fallbackArticles) {
        if (!article.published) continue;
        
        let relevance = 0;
        const highlights: string[] = [];
        
        for (const term of searchTerms) {
          if (article.title.toLowerCase().includes(term)) {
            relevance += 10;
            highlights.push(article.title);
          }
          if (article.description.toLowerCase().includes(term)) {
            relevance += 5;
            const descMatch = article.description.match(new RegExp(`.{0,50}${term}.{0,50}`, 'i'));
            if (descMatch) highlights.push(descMatch[0]);
          }
          if (article.tags.some((tag) => tag.toLowerCase().includes(term))) {
            relevance += 3;
          }
          if (article.category.toLowerCase().includes(term)) {
            relevance += 1;
          }
        }
        
        if (relevance > 0) {
          results.push({
            article,
            relevance,
            highlights: [...new Set(highlights)].slice(0, 3),
          });
        }
      }
      
      results.sort((a, b) => b.relevance - a.relevance);
      return results.slice(0, limit);
    }
    return [];
  }
};

/**
 * Get popular articles
 */
export const getPopularArticles = async (limit: number = 4): Promise<KnowledgeBaseArticle[]> => {
  try {
    const response = await apiGet<ArticlesResponse>(`/api/v1/knowledge-base/articles/popular?limit=${limit}`, { skipAuth: true });
    return response.data || [];
  } catch (error) {
    console.warn('Failed to fetch popular articles from API, using fallback data:', error);
    // Use fallback data if network error (backend not available)
    if (isNetworkError(error)) {
      return fallbackArticles
        .filter(a => a.published)
        .sort((a, b) => b.viewCount - a.viewCount)
        .slice(0, limit);
    }
    return [];
  }
};

