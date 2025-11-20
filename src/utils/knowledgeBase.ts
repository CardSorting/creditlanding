/**
 * Knowledge Base utility functions for managing user preferences
 * Includes bookmarks, feedback, recent searches, and reading progress
 */

const STORAGE_KEYS = {
  BOOKMARKS: 'kb_bookmarks',
  FEEDBACK: 'kb_feedback',
  RECENT_SEARCHES: 'kb_recent_searches',
  READING_PROGRESS: 'kb_reading_progress',
  SEARCH_SUGGESTIONS: 'kb_search_suggestions',
  RECENTLY_VIEWED: 'kb_recently_viewed',
} as const;

export interface ArticleFeedback {
  articleId: string;
  helpful: boolean;
  timestamp: string;
  comment?: string;
}

export interface ReadingProgress {
  articleId: string;
  progress: number; // 0-100
  lastReadAt: string;
}

export interface Bookmark {
  articleId: string;
  articleTitle: string;
  articleSlug: string;
  category: string;
  bookmarkedAt: string;
}

export interface RecentlyViewedArticle {
  articleId: string;
  articleTitle: string;
  articleSlug: string;
  category: string;
  viewedAt: string;
}

/**
 * Bookmarks
 */
export const getBookmarks = (): Bookmark[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.BOOKMARKS);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const addBookmark = (article: {
  id: string;
  title: string;
  slug: string;
  category: string;
}): void => {
  const bookmarks = getBookmarks();
  if (!bookmarks.find((b) => b.articleId === article.id)) {
    bookmarks.unshift({
      articleId: article.id,
      articleTitle: article.title,
      articleSlug: article.slug,
      category: article.category,
      bookmarkedAt: new Date().toISOString(),
    });
    localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarks));
  }
};

export const removeBookmark = (articleId: string): void => {
  const bookmarks = getBookmarks().filter((b) => b.articleId !== articleId);
  localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarks));
};

export const isBookmarked = (articleId: string): boolean => {
  return getBookmarks().some((b) => b.articleId === articleId);
};

/**
 * Feedback
 */
export const getFeedback = (): ArticleFeedback[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.FEEDBACK);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const submitFeedback = (
  articleId: string,
  helpful: boolean,
  comment?: string
): void => {
  const feedback = getFeedback();
  const existingIndex = feedback.findIndex((f) => f.articleId === articleId);
  
  const newFeedback: ArticleFeedback = {
    articleId,
    helpful,
    timestamp: new Date().toISOString(),
    comment,
  };

  if (existingIndex >= 0) {
    feedback[existingIndex] = newFeedback;
  } else {
    feedback.push(newFeedback);
  }

  localStorage.setItem(STORAGE_KEYS.FEEDBACK, JSON.stringify(feedback));
};

export const getArticleFeedback = (articleId: string): ArticleFeedback | null => {
  return getFeedback().find((f) => f.articleId === articleId) || null;
};

/**
 * Recent Searches
 */
export const getRecentSearches = (limit: number = 10): string[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.RECENT_SEARCHES);
    const searches = stored ? JSON.parse(stored) : [];
    return searches.slice(0, limit);
  } catch {
    return [];
  }
};

export const addRecentSearch = (query: string): void => {
  if (!query.trim()) return;
  
  const searches = getRecentSearches(20);
  const normalizedQuery = query.trim().toLowerCase();
  
  // Remove if exists and add to front
  const filtered = searches.filter((s) => s.toLowerCase() !== normalizedQuery);
  filtered.unshift(normalizedQuery);
  
  localStorage.setItem(
    STORAGE_KEYS.RECENT_SEARCHES,
    JSON.stringify(filtered.slice(0, 20))
  );
};

export const clearRecentSearches = (): void => {
  localStorage.removeItem(STORAGE_KEYS.RECENT_SEARCHES);
};

/**
 * Reading Progress
 */
export const getReadingProgress = (articleId: string): number => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.READING_PROGRESS);
    const progress = stored ? JSON.parse(stored) : {};
    return progress[articleId]?.progress || 0;
  } catch {
    return 0;
  }
};

export const saveReadingProgress = (articleId: string, progress: number): void => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.READING_PROGRESS);
    const allProgress = stored ? JSON.parse(stored) : {};
    
    allProgress[articleId] = {
      progress: Math.min(100, Math.max(0, progress)),
      lastReadAt: new Date().toISOString(),
    };
    
    localStorage.setItem(STORAGE_KEYS.READING_PROGRESS, JSON.stringify(allProgress));
  } catch {
    // Ignore errors
  }
};

export const getAllReadingProgress = (): Record<string, ReadingProgress> => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.READING_PROGRESS);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

/**
 * Search Suggestions (based on article titles and tags)
 */
export const generateSearchSuggestions = (
  query: string,
  articles: Array<{ title: string; tags: string[]; category: string }>,
  limit: number = 5
): string[] => {
  if (!query.trim()) return [];
  
  const normalizedQuery = query.toLowerCase();
  const suggestions = new Set<string>();
  
  // Match article titles
  for (const article of articles) {
    if (article.title.toLowerCase().includes(normalizedQuery)) {
      const words = article.title.split(/\s+/);
      for (const word of words) {
        if (word.toLowerCase().startsWith(normalizedQuery) && word.length > normalizedQuery.length) {
          suggestions.add(word);
          if (suggestions.size >= limit) break;
        }
      }
    }
    if (suggestions.size >= limit) break;
  }
  
  // Match tags
  if (suggestions.size < limit) {
    for (const article of articles) {
      for (const tag of article.tags) {
        if (tag.toLowerCase().includes(normalizedQuery) && !suggestions.has(tag)) {
          suggestions.add(tag);
          if (suggestions.size >= limit) break;
        }
      }
      if (suggestions.size >= limit) break;
    }
  }
  
  return Array.from(suggestions).slice(0, limit);
};

/**
 * Recently Viewed Articles
 */
export const getRecentlyViewed = (limit: number = 5): RecentlyViewedArticle[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.RECENTLY_VIEWED);
    const viewed = stored ? JSON.parse(stored) : [];
    return viewed.slice(0, limit);
  } catch {
    return [];
  }
};

export const addRecentlyViewed = (article: {
  id: string;
  title: string;
  slug: string;
  category: string;
}): void => {
  try {
    const viewed = getRecentlyViewed(20);
    const newView: RecentlyViewedArticle = {
      articleId: article.id,
      articleTitle: article.title,
      articleSlug: article.slug,
      category: article.category,
      viewedAt: new Date().toISOString(),
    };
    
    // Remove if exists and add to front
    const filtered = viewed.filter((v) => v.articleId !== article.id);
    filtered.unshift(newView);
    
    localStorage.setItem(
      STORAGE_KEYS.RECENTLY_VIEWED,
      JSON.stringify(filtered.slice(0, 20))
    );
  } catch {
    // Ignore errors
  }
};

export const clearRecentlyViewed = (): void => {
  localStorage.removeItem(STORAGE_KEYS.RECENTLY_VIEWED);
};

