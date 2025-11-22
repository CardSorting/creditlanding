/**
 * Card Marketplace utility functions
 * 
 * Utilities specific to the card/design set marketplace.
 * This is separate from avatar marketplace utilities.
 */

const STORAGE_KEYS = {
  RECENT_SEARCHES: 'card_marketplace_recent_searches',
  POPULAR_SEARCHES: 'card_marketplace_popular_searches',
} as const;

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
 * Popular Searches (tracked locally)
 */
export const getPopularSearches = (limit: number = 10): Array<{ query: string; count: number }> => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.POPULAR_SEARCHES);
    const searches = stored ? JSON.parse(stored) : [];
    return searches
      .sort((a: { count: number }, b: { count: number }) => b.count - a.count)
      .slice(0, limit);
  } catch {
    return [];
  }
};

export const trackSearch = (query: string): void => {
  if (!query.trim()) return;
  
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.POPULAR_SEARCHES);
    const searches: Array<{ query: string; count: number }> = stored ? JSON.parse(stored) : [];
    const normalizedQuery = query.trim().toLowerCase();
    
    const existingIndex = searches.findIndex((s) => s.query === normalizedQuery);
    
    if (existingIndex >= 0) {
      searches[existingIndex].count += 1;
    } else {
      searches.push({ query: normalizedQuery, count: 1 });
    }
    
    // Keep only top 100 searches
    searches.sort((a, b) => b.count - a.count);
    localStorage.setItem(
      STORAGE_KEYS.POPULAR_SEARCHES,
      JSON.stringify(searches.slice(0, 100))
    );
  } catch {
    // Ignore errors
  }
};

/**
 * Generate search suggestions from listings and tags with improved ranking
 */
export interface SearchSuggestion {
  text: string;
  score: number;
  type: 'title' | 'tag' | 'recent' | 'popular';
}

export const generateSearchSuggestions = (
  query: string,
  listings: Array<{ title: string; tags?: Array<{ name: string; displayName: string }>; total_sales?: number }>,
  tags: Array<{ name: string; displayName: string; usageCount?: number }>,
  recentSearches: string[] = [],
  limit: number = 5
): SearchSuggestion[] => {
  if (!query.trim()) return [];
  
  const normalizedQuery = query.toLowerCase().trim();
  const suggestions: SearchSuggestion[] = [];
  
  // Score and collect title matches
  for (const listing of listings) {
    const title = listing.title.toLowerCase();
    if (title.includes(normalizedQuery)) {
      const words = listing.title.split(/\s+/);
      for (const word of words) {
        const wordLower = word.toLowerCase();
        if (wordLower.startsWith(normalizedQuery) && wordLower.length > normalizedQuery.length) {
          // Higher score for exact prefix matches
          let score = wordLower === normalizedQuery ? 100 : 80;
          // Boost score based on sales (popularity)
          if (listing.total_sales) {
            score += Math.min(listing.total_sales / 10, 20);
          }
          suggestions.push({
            text: word,
            score,
            type: 'title',
          });
        }
      }
    }
  }
  
  // Score and collect tag matches
  for (const tag of tags) {
    const tagName = tag.displayName || tag.name;
    const tagLower = tagName.toLowerCase();
    if (tagLower.includes(normalizedQuery)) {
      let score = tagLower.startsWith(normalizedQuery) ? 70 : 50;
      // Boost score based on usage count
      if (tag.usageCount) {
        score += Math.min(tag.usageCount / 5, 15);
      }
      suggestions.push({
        text: tagName,
        score,
        type: 'tag',
      });
    }
  }
  
  // Add recent searches that match
  for (const recent of recentSearches) {
    const recentLower = recent.toLowerCase();
    if (recentLower.includes(normalizedQuery) && recentLower !== normalizedQuery) {
      suggestions.push({
        text: recent,
        score: 60,
        type: 'recent',
      });
    }
  }
  
  // Remove duplicates and sort by score
  const unique = new Map<string, SearchSuggestion>();
  for (const suggestion of suggestions) {
    const key = suggestion.text.toLowerCase();
    const existing = unique.get(key);
    if (!existing || suggestion.score > existing.score) {
      unique.set(key, suggestion);
    }
  }
  
  return Array.from(unique.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
};

/**
 * Highlight search terms in text
 */
export const highlightSearchTerms = (text: string, searchQuery: string): string => {
  if (!searchQuery.trim()) return text;
  
  const terms = searchQuery.trim().split(/\s+/).filter(t => t.length > 0);
  if (terms.length === 0) return text;
  
  let highlighted = text;
  const regex = new RegExp(`(${terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  
  return highlighted.replace(regex, '<mark class="bg-indigo-500/30 text-indigo-200 rounded px-0.5">$1</mark>');
};

