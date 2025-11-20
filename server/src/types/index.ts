// ... existing types ...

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

// ... existing types ...
