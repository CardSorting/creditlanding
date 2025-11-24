/**
 * Metadata generation utilities for Next.js
 * Provides helpers for generating metadata in Server Components and dynamic routes
 */

import type { Metadata } from 'next';

/**
 * Create a metadata generator function for dynamic routes
 * @param baseMetadata - Base metadata to extend
 * @param getDynamicMetadata - Function to generate dynamic metadata from params
 */
export function createMetadataGenerator<T extends Record<string, string | string[]>>(
  baseMetadata: Metadata,
  getDynamicMetadata?: (params: T) => Partial<Metadata>
) {
  return async (props: {
    params: Promise<T> | T;
    searchParams?: Promise<Record<string, string | string[] | undefined>> | Record<string, string | string[] | undefined>;
  }): Promise<Metadata> => {
    // Await params if it's a Promise (Next.js 15)
    const resolvedParams = props.params instanceof Promise ? await props.params : props.params;
    
    const dynamicMetadata = getDynamicMetadata ? getDynamicMetadata(resolvedParams) : {};
    
    return {
      ...baseMetadata,
      ...dynamicMetadata,
    };
  };
}

/**
 * Generate metadata for article pages
 */
export function generateArticleMetadata(id: string): Metadata {
  return {
    title: `Article ${id} | GALX Support`,
    description: 'Read our support article',
  };
}
