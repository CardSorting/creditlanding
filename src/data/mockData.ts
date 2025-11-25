/**
 * Mock data for development and testing
 * This file provides stub data for stats controllers
 */

export interface MockGalleryItem {
  sales?: number;
  remixes?: number;
  price?: number;
}

export interface MockCreator {
  id: string;
  name: string;
}

// Stub data - replace with actual data source in production
export const creators: MockCreator[] = [];
export const gallery: MockGalleryItem[] = [];

