'use client';

import { ReactNode, lazy, Suspense } from "react";
import { useIntersectionObserver } from "../hooks/useIntersectionObserver";

// Lazy load Footer component for better initial load performance
const Footer = lazy(() => import("./Footer").then(module => ({ default: module.Footer })));

interface PageLayoutProps {
  children: ReactNode;
  /** Whether to show the full footer (default: true) */
  showFooter?: boolean;
  /** Footer variant: 'full' | 'minimal' */
  footerVariant?: "full" | "minimal";
  /** Custom className for the main content wrapper */
  className?: string;
}

/**
 * PageLayout component that wraps page content with a footer
 * Use this to ensure consistent layout across pages
 */
export function PageLayout({
  children,
  showFooter = true,
  footerVariant = "full",
  className = "",
}: PageLayoutProps) {
  const [footerRef, isFooterVisible] = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.1,
    rootMargin: '200px', // Start loading footer when it's 200px away
    triggerOnce: true,
  });

  return (
    <div className={`flex flex-col min-h-screen ${className}`}>
      <main className="flex-grow flex flex-col">
        {children}
      </main>
      {showFooter && (
        <div ref={footerRef} className="mt-auto shrink-0">
          {isFooterVisible && (
            <Suspense fallback={
              <footer className="border-t border-[rgba(255,255,255,0.12)] bg-[#030510]/50 backdrop-blur-xl w-full relative z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
                  <div className="text-sm text-[#9fb3c9] text-center">
                    © {new Date().getFullYear()} GALX. All rights reserved.
                  </div>
                </div>
              </footer>
            }>
              <Footer full={footerVariant === "full"} className="mt-auto shrink-0" />
            </Suspense>
          )}
        </div>
      )}
    </div>
  );
}

