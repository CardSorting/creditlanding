/**
 * Search Autocomplete Service
 * 
 * Provides search autocomplete functionality for marketplace listings.
 * Uses in-memory indexing for fast suggestions.
 */

import logger from '../../../shared/utils/logger';
import { ListingQueryService } from './listingQueryService';
import type { MarketplaceListingWithDesigns } from '../types';

/**
 * Search suggestion
 */
export interface SearchSuggestion {
  text: string;
  type: 'listing' | 'tag' | 'seller';
  count?: number;
  score: number;
}

/**
 * Autocomplete result
 */
export interface AutocompleteResult {
  suggestions: SearchSuggestion[];
  query: string;
  totalResults?: number;
}

/**
 * Search Autocomplete Service
 * In-memory autocomplete with caching
 */
export class SearchAutocompleteService {
  // In-memory index for fast lookups
  private static titleIndex = new Map<string, Set<string>>();
  private static tagIndex = new Map<string, Set<string>>();
  private static sellerIndex = new Map<string, Set<string>>();
  
  // Cache for autocomplete results
  private static autocompleteCache = new Map<string, AutocompleteResult>();
  private static cacheTTL = 5 * 60 * 1000; // 5 minutes

  /**
   * Build search index from database listings
   */
  static async buildIndexFromDatabase(): Promise<void> {
    const { ListingQueryService } = await import('./listingQueryService');
    const listings = await ListingQueryService.getListingsArray({
      status: 'active',
      limit: 10000, // Build index for up to 10k active listings
    });
    await this.buildIndex(listings);
  }

  /**
   * Build search index from listings
   */
  static async buildIndex(listings: MarketplaceListingWithDesigns[]): Promise<void> {
    this.titleIndex.clear();
    this.tagIndex.clear();
    this.sellerIndex.clear();

    for (const listing of listings) {
      // Index title words
      const titleWords = this.extractWords(listing.title);
      for (const word of titleWords) {
        if (!this.titleIndex.has(word)) {
          this.titleIndex.set(word, new Set());
        }
        this.titleIndex.get(word)!.add(listing.id);
      }

      // Index tags
      if (listing.tags) {
        for (const tag of listing.tags) {
          const tagName = tag.name.toLowerCase();
          if (!this.tagIndex.has(tagName)) {
            this.tagIndex.set(tagName, new Set());
          }
          this.tagIndex.get(tagName)!.add(listing.id);
        }
      }

      // Index seller handle
      if (listing.seller_handle) {
        const sellerHandle = listing.seller_handle.toLowerCase();
        if (!this.sellerIndex.has(sellerHandle)) {
          this.sellerIndex.set(sellerHandle, new Set());
        }
        this.sellerIndex.get(sellerHandle)!.add(listing.id);
      }
    }

    logger.info('Search autocomplete index built', {
      titleWords: this.titleIndex.size,
      tags: this.tagIndex.size,
      sellers: this.sellerIndex.size,
    });
  }

  /**
   * Get autocomplete suggestions
   */
  static async getSuggestions(
    query: string,
    limit: number = 10
  ): Promise<AutocompleteResult> {
    if (!query || query.length < 2) {
      return { suggestions: [], query };
    }

    // Check cache
    const cacheKey = `${query}:${limit}`;
    const cached = this.autocompleteCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    const queryLower = query.toLowerCase();
    const suggestions: SearchSuggestion[] = [];

    // Search titles
    const titleSuggestions = this.searchTitles(queryLower, limit);
    suggestions.push(...titleSuggestions);

    // Search tags
    const tagSuggestions = this.searchTags(queryLower, limit);
    suggestions.push(...tagSuggestions);

    // Search sellers
    const sellerSuggestions = this.searchSellers(queryLower, limit);
    suggestions.push(...sellerSuggestions);

    // Sort by score and limit
    suggestions.sort((a, b) => b.score - a.score);
    const result: AutocompleteResult = {
      suggestions: suggestions.slice(0, limit),
      query,
    };

    // Cache result
    this.autocompleteCache.set(cacheKey, result);
    setTimeout(() => {
      this.autocompleteCache.delete(cacheKey);
    }, this.cacheTTL);

    return result;
  }

  /**
   * Search titles
   */
  private static searchTitles(query: string, limit: number): SearchSuggestion[] {
    const suggestions: SearchSuggestion[] = [];
    const queryWords = this.extractWords(query);

    for (const [word, listingIds] of this.titleIndex.entries()) {
      if (word.startsWith(query) || queryWords.some(qw => word.includes(qw))) {
        const score = this.calculateScore(word, query);
        suggestions.push({
          text: word,
          type: 'listing',
          count: listingIds.size,
          score,
        });
      }
    }

    return suggestions.slice(0, limit);
  }

  /**
   * Search tags
   */
  private static searchTags(query: string, limit: number): SearchSuggestion[] {
    const suggestions: SearchSuggestion[] = [];

    for (const [tag, listingIds] of this.tagIndex.entries()) {
      if (tag.startsWith(query) || tag.includes(query)) {
        const score = this.calculateScore(tag, query);
        suggestions.push({
          text: tag,
          type: 'tag',
          count: listingIds.size,
          score: score * 1.2, // Boost tag matches
        });
      }
    }

    return suggestions.slice(0, limit);
  }

  /**
   * Search sellers
   */
  private static searchSellers(query: string, limit: number): SearchSuggestion[] {
    const suggestions: SearchSuggestion[] = [];

    for (const [seller, listingIds] of this.sellerIndex.entries()) {
      if (seller.startsWith(query) || seller.includes(query)) {
        const score = this.calculateScore(seller, query);
        suggestions.push({
          text: seller,
          type: 'seller',
          count: listingIds.size,
          score: score * 1.1, // Slight boost for seller matches
        });
      }
    }

    return suggestions.slice(0, limit);
  }

  /**
   * Extract words from text
   */
  private static extractWords(text: string): string[] {
    return text
      .toLowerCase()
      .split(/\s+/)
      .filter(word => word.length >= 2)
      .map(word => word.replace(/[^\w]/g, ''));
  }

  /**
   * Calculate relevance score
   */
  private static calculateScore(text: string, query: string): number {
    let score = 0;

    // Exact match
    if (text === query) {
      score += 100;
    }
    // Starts with query
    else if (text.startsWith(query)) {
      score += 50;
    }
    // Contains query
    else if (text.includes(query)) {
      score += 25;
    }

    // Length penalty (shorter is better)
    score -= text.length * 0.1;

    return Math.max(0, score);
  }

  /**
   * Clear cache
   */
  static clearCache(): void {
    this.autocompleteCache.clear();
  }

  /**
   * Get index statistics
   */
  static getIndexStats(): {
    titleWords: number;
    tags: number;
    sellers: number;
    cacheSize: number;
  } {
    return {
      titleWords: this.titleIndex.size,
      tags: this.tagIndex.size,
      sellers: this.sellerIndex.size,
      cacheSize: this.autocompleteCache.size,
    };
  }
}

