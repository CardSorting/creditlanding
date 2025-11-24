/**
 * Next.js Route Types
 * Provides type-safe utilities for Next.js App Router
 */

import type { Metadata } from 'next';

/**
 * Type helper for page component props with params
 * In Next.js 15+, params are always Promises
 */
export type PageProps<T extends Record<string, string | string[]> = Record<string, string | string[]>> = {
  params: Promise<T>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * Type helper for async page component props (Next.js 15+)
 */
export type AsyncPageProps<T extends Record<string, string | string[]> = Record<string, string | string[]>> = {
  params: Promise<T>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * Metadata generator function type
 */
export type MetadataGenerator = (props: {
  params?: Record<string, string | string[]>;
  searchParams?: Record<string, string | string[] | undefined>;
}) => Promise<Metadata> | Metadata;

/**
 * Route segment config
 */
export type RouteSegmentConfig = {
  dynamic?: 'auto' | 'force-dynamic' | 'error' | 'force-static';
  dynamicParams?: boolean;
  revalidate?: false | number | 'force-cache';
  fetchCache?: 'auto' | 'default-cache' | 'only-cache' | 'force-cache' | 'default-no-store' | 'only-no-store' | 'force-no-store';
  runtime?: 'nodejs' | 'edge';
  preferredRegion?: 'auto' | 'global' | 'home' | string[];
};

/**
 * Generate static params function type
 * Used for static generation of dynamic routes
 */
export type GenerateStaticParams<T extends Record<string, string | string[]> = Record<string, string | string[]>> = () => Promise<T[]>;

/**
 * Generate metadata function type for dynamic routes
 * Used to generate metadata based on route params
 */
export type GenerateMetadataFunction<T extends Record<string, string | string[]> = Record<string, string | string[]>> = (
  props: {
    params: Promise<T> | T;
    searchParams?: Promise<Record<string, string | string[] | undefined>> | Record<string, string | string[] | undefined>;
  }
) => Promise<Metadata> | Metadata;
