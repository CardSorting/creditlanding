/**
 * Sign-In Page with OAuth Support
 * 
 * Provides both credential-based and OAuth sign-in options
 * OAuth providers (GitHub, Google) are configured in Stack Auth dashboard
 */

'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { SignIn } from '@stackframe/react';

export default function SignInPage() {
  // Add 'loaded' class to body for fade-in effect
  useEffect(() => {
    if (document.body && !document.body.classList.contains('loaded')) {
      document.body.classList.add('loaded');
    }

    // Add custom CSS for Stack Auth components to ensure visibility
    const style = document.createElement('style');
    style.id = 'stack-auth-override';
    style.textContent = `
      /* Override Stack Auth styles for better visibility */
      .stack-scope * {
        color: #111827 !important;
      }
      .stack-scope h1, .stack-scope h2, .stack-scope h3 {
        color: #111827 !important;
        font-weight: 700 !important;
      }
      .stack-scope label {
        color: #374151 !important;
        font-weight: 600 !important;
      }
      .stack-scope input {
        background: white !important;
        color: #111827 !important;
        border: 2px solid #d1d5db !important;
      }
      .stack-scope input:focus {
        border-color: #6366f1 !important;
      }
      .stack-scope button {
        font-weight: 600 !important;
      }
      .stack-scope a {
        color: #4f46e5 !important;
        font-weight: 600 !important;
      }
      .stack-scope a:hover {
        color: #4338ca !important;
      }
    `;
    document.head.appendChild(style);

    return () => {
      const existingStyle = document.getElementById('stack-auth-override');
      if (existingStyle) {
        existingStyle.remove();
      }
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
      {/* Subtle gradient decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-60">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-gradient-to-br from-indigo-200 to-purple-200 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-gradient-to-br from-blue-200 to-indigo-200 rounded-full blur-3xl" />
      </div>

      {/* Header with back button */}
      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 py-6">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-gray-700 hover:text-gray-900 hover:bg-gray-100 transition-all group"
          >
            <svg className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </Link>
        </div>
      </div>

      {/* Main content - centered vertically */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12">
        <div className="w-full max-w-md">
          {/* Logo and heading - clean hierarchy */}
          <div className="text-center mb-8">
            <Link href="/" className="inline-block mb-8 group">
              <div className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl shadow-lg shadow-indigo-500/30 group-hover:shadow-indigo-500/50 transition-all duration-200">
                <span className="text-2xl font-bold text-white">G</span>
              </div>
            </Link>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">
              Sign in to GALX
            </h1>
            <p className="text-base text-gray-600 font-medium">
              Welcome back! Please enter your details.
            </p>
          </div>

          {/* Main auth card - cleaner design */}
          <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 mb-6">
            <SignIn fullPage={false} />
          </div>

          {/* Sign up prompt - clear CTA */}
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <Link 
                href="/sign-up" 
                className="font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
              >
                Sign up for free
              </Link>
            </p>
          </div>

          {/* Footer - subtle and unobtrusive */}
          <div className="mt-12 text-center">
            <p className="text-xs text-gray-500">
              By signing in, you agree to our{' '}
              <Link href="/terms" className="text-gray-700 hover:text-gray-900 underline underline-offset-2">Terms of Service</Link>
              {' '}and{' '}
              <Link href="/privacy" className="text-gray-700 hover:text-gray-900 underline underline-offset-2">Privacy Policy</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

