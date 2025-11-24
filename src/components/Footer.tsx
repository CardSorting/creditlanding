'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from "../contexts/AuthContext";

interface FooterProps {
  /** Whether to show the full footer with all sections (default: true) */
  full?: boolean;
  /** Custom className for the footer container */
  className?: string;
}

export function Footer({ full = true, className = "" }: FooterProps) {
  const router = useRouter();
  const { isAuth } = useAuth();

  const handleGetStarted = () => {
    if (isAuth) {
      router.push("/designer");
    } else {
      router.push("/sign-up");
    }
  };

  if (!full) {
    // Minimal footer version
    return (
      <footer className={`border-t border-[rgba(255,255,255,0.12)] bg-[#030510]/50 backdrop-blur-xl w-full relative z-10 ${className}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-sm text-[#9fb3c9]">
              © {new Date().getFullYear()} GALX. All rights reserved.
            </div>
            <div className="flex gap-6 text-sm">
              <Link
                href="/"
                className="text-[#9fb3c9] hover:text-[#7ce7c6] transition-colors duration-300"
              >
                Avatar Creator
              </Link>
              <Link
                href="/privacy"
                className="text-[#9fb3c9] hover:text-[#7ce7c6] transition-colors duration-300"
              >
                Privacy
              </Link>
              <Link
                href="/terms"
                className="text-[#9fb3c9] hover:text-[#7ce7c6] transition-colors duration-300"
              >
                Terms
              </Link>
              <Link
                href="/support"
                className="text-[#9fb3c9] hover:text-[#7ce7c6] transition-colors duration-300"
              >
                Support
              </Link>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  // Full footer version
  return (
    <footer className={`bg-[#030510] border-t border-[rgba(255,255,255,0.12)] w-full relative z-10 ${className}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 mb-12">
          {/* Brand Section */}
          <div className="lg:col-span-1">
            <h3 className="text-xl font-bold text-[#f2f5ff] mb-4">GALX</h3>
            <p className="text-sm text-[#9fb3c9] leading-relaxed mb-4">
              Your AI graphic designer that brings digital creations to life as physical products. Create, customize, and transform your designs into reality.
            </p>
          </div>

          {/* Product Links */}
          <div>
            <h5 className="text-sm font-bold text-[#f2f5ff] mb-4 uppercase tracking-wider">
              Product
            </h5>
            <nav className="flex flex-col gap-3">
              <Link
                href="/"
                className="text-sm text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 hover:translate-x-1 inline-block w-fit font-medium"
              >
                Avatar Creator
              </Link>
              <Link
                href="/designer"
                className="text-sm text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 hover:translate-x-1 inline-block w-fit"
              >
                Card Designer
              </Link>
              <Link
                href="/marketplace"
                className="text-sm text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 hover:translate-x-1 inline-block w-fit"
              >
                Marketplace
              </Link>
              {isAuth && (
                <Link
                  href="/gallery"
                  className="text-sm text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 hover:translate-x-1 inline-block w-fit"
                >
                  My Gallery
                </Link>
              )}
              {isAuth && (
                <Link
                  href="/seller"
                  className="text-sm text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 hover:translate-x-1 inline-block w-fit"
                >
                  Seller Dashboard
                </Link>
              )}
            </nav>
          </div>

          {/* Resources Links */}
          <div>
            <h5 className="text-sm font-bold text-[#f2f5ff] mb-4 uppercase tracking-wider">
              Resources
            </h5>
            <nav className="flex flex-col gap-3">
              <Link
                href="/support"
                className="text-sm text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 hover:translate-x-1 inline-block w-fit"
              >
                Support
              </Link>
              <Link
                href="/privacy"
                className="text-sm text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 hover:translate-x-1 inline-block w-fit"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="text-sm text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 hover:translate-x-1 inline-block w-fit"
              >
                Terms of Service
              </Link>
              {!isAuth && (
                <Link
                  href="/sign-up"
                  className="text-sm text-[#9fb3c9] hover:text-[#7ce7c6] transition-all duration-300 hover:translate-x-1 inline-block w-fit"
                >
                  Get Started
                </Link>
              )}
            </nav>
          </div>

          {/* CTA Section */}
          <div>
            <h5 className="text-sm font-bold text-[#f2f5ff] mb-4 uppercase tracking-wider">
              Ready to start?
            </h5>
            <p className="text-sm text-[#9fb3c9] mb-6 leading-relaxed">
              Join thousands of creators using AI to design graphics that become physical products.
            </p>
            <button
              onClick={handleGetStarted}
              className="px-6 py-3 bg-gradient-to-r from-[#5ad1f5] to-[#7ce7c6] text-[#081420] font-semibold rounded-lg hover:opacity-90 transition-all duration-300 shadow-lg hover:shadow-[0_0_30px_rgba(124,231,198,0.3)] hover:scale-105"
            >
              {isAuth ? "Go to Designer" : "Get Started Free"}
            </button>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[rgba(255,255,255,0.12)] flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-sm text-[#9fb3c9]">
            © {new Date().getFullYear()} GALX. All rights reserved.
          </div>
          <div className="flex gap-6 text-sm">
            <Link
              href="/privacy"
              className="text-[#9fb3c9] hover:text-[#7ce7c6] transition-colors duration-300"
            >
              Privacy
            </Link>
            <Link
              href="/terms"
              className="text-[#9fb3c9] hover:text-[#7ce7c6] transition-colors duration-300"
            >
              Terms
            </Link>
            <Link
              href="/support"
              className="text-[#9fb3c9] hover:text-[#7ce7c6] transition-colors duration-300"
            >
              Support
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

