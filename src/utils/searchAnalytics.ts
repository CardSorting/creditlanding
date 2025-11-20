/**
 * Search analytics tracking utilities
 * Tracks user search behavior for insights and improvements
 */

const STORAGE_KEYS = {
  SEARCH_CLICKS: 'marketplace_search_clicks',
  SEARCH_QUERIES: 'marketplace_search_queries',
} as const;

export interface SearchClickEvent {
  query: string;
  listingId: string;
  listingTitle: string;
  position: number; // Position in results (0-indexed)
  timestamp: string;
}

export interface SearchQueryEvent {
  query: string;
  resultCount: number;
  searchTime: number;
  timestamp: string;
}

/**
 * Track when a user clicks on a search result
 */
export function trackSearchClick(
  query: string,
  listingId: string,
  listingTitle: string,
  position: number
): void {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SEARCH_CLICKS);
    const clicks: SearchClickEvent[] = stored ? JSON.parse(stored) : [];
    
    clicks.push({
      query: query.trim().toLowerCase(),
      listingId,
      listingTitle,
      position,
      timestamp: new Date().toISOString(),
    });
    
    // Keep only last 100 clicks
    const trimmed = clicks.slice(-100);
    localStorage.setItem(STORAGE_KEYS.SEARCH_CLICKS, JSON.stringify(trimmed));
  } catch {
    // Ignore errors
  }
}

/**
 * Track search query execution
 */
export function trackSearchQuery(
  query: string,
  resultCount: number,
  searchTime: number
): void {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SEARCH_QUERIES);
    const queries: SearchQueryEvent[] = stored ? JSON.parse(stored) : [];
    
    queries.push({
      query: query.trim().toLowerCase(),
      resultCount,
      searchTime,
      timestamp: new Date().toISOString(),
    });
    
    // Keep only last 200 queries
    const trimmed = queries.slice(-200);
    localStorage.setItem(STORAGE_KEYS.SEARCH_QUERIES, JSON.stringify(trimmed));
  } catch {
    // Ignore errors
  }
}

/**
 * Get search click analytics
 */
export function getSearchClickAnalytics(): {
  totalClicks: number;
  averagePosition: number;
  topQueries: Array<{ query: string; count: number }>;
} {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.SEARCH_CLICKS);
    const clicks: SearchClickEvent[] = stored ? JSON.parse(stored) : [];
    
    if (clicks.length === 0) {
      return { totalClicks: 0, averagePosition: 0, topQueries: [] };
    }
    
    const averagePosition =
      clicks.reduce((sum, click) => sum + click.position, 0) / clicks.length;
    
    const queryCounts = new Map<string, number>();
    for (const click of clicks) {
      queryCounts.set(click.query, (queryCounts.get(click.query) || 0) + 1);
    }
    
    const topQueries = Array.from(queryCounts.entries())
      .map(([query, count]) => ({ query, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    
    return {
      totalClicks: clicks.length,
      averagePosition: Math.round(averagePosition * 10) / 10,
      topQueries,
    };
  } catch {
    return { totalClicks: 0, averagePosition: 0, topQueries: [] };
  }
}

/**
 * Clear analytics data
 */
export function clearSearchAnalytics(): void {
  localStorage.removeItem(STORAGE_KEYS.SEARCH_CLICKS);
  localStorage.removeItem(STORAGE_KEYS.SEARCH_QUERIES);
}

