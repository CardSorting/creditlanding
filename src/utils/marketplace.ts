/**
 * Marketplace utility functions for managing search history and suggestions
 */

const STORAGE_KEYS = {
  RECENT_SEARCHES: 'marketplace_recent_searches',
  POPULAR_SEARCHES: 'marketplace_popular_searches',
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
 * Generate search suggestions from listings and tags
 */
export const generateSearchSuggestions = (
  query: string,
  listings: Array<{ title: string; tags?: Array<{ name: string; displayName: string }> }>,
  tags: Array<{ name: string; displayName: string }>,
  limit: number = 5
): string[] => {
  if (!query.trim()) return [];
  
  const normalizedQuery = query.toLowerCase();
  const suggestions = new Set<string>();
  
  // Match listing titles
  for (const listing of listings) {
    if (listing.title.toLowerCase().includes(normalizedQuery)) {
      const words = listing.title.split(/\s+/);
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
    for (const tag of tags) {
      const tagName = tag.displayName || tag.name;
      if (tagName.toLowerCase().includes(normalizedQuery) && !suggestions.has(tagName)) {
        suggestions.add(tagName);
        if (suggestions.size >= limit) break;
      }
    }
  }
  
  return Array.from(suggestions).slice(0, limit);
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

