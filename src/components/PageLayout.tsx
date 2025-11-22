import { ReactNode } from "react";
import { Footer } from "./Footer";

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
  return (
    <div className={`flex flex-col min-h-screen ${className}`}>
      <main className="flex-grow flex flex-col">
        {children}
      </main>
      {showFooter && (
        <Footer full={footerVariant === "full"} className="mt-auto shrink-0" />
      )}
    </div>
  );
}

