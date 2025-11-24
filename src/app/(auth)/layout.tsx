import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/metadata';

export const metadata: Metadata = {
  ...pageMetadata.signIn, // Default to sign-in metadata, can be overridden by pages
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Auth route group layout
 * Groups authentication-related routes together for organization
 * Routes: /sign-in, /sign-up
 */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

