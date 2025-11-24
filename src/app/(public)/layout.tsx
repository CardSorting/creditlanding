import type { Metadata } from 'next';

/**
 * Public route group layout
 * Groups public-facing routes together for organization
 * Routes: /privacy, /terms, /support
 */
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

