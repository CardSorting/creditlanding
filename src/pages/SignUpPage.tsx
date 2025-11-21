/**
 * Sign-Up Page with OAuth Support
 * 
 * Provides both credential-based and OAuth sign-up options
 */

/**
 * Sign-Up Page with OAuth Support
 * 
 * Provides both credential-based and OAuth sign-up options
 * OAuth providers (GitHub, Google) are configured in Stack Auth dashboard
 */

import { SignUp, OAuthButtonGroup } from '@stackframe/react';

export default function SignUpPage() {

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Use OAuth or credentials to sign up
          </p>
        </div>

        <div className="mt-8 space-y-6">
          {/* OAuth Buttons - GitHub and Google */}
          <div>
            <OAuthButtonGroup type="sign-up" />
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gray-50 text-gray-500">Or create account with</span>
            </div>
          </div>

          {/* Credential Sign-Up */}
          <div>
            <SignUp
              fullPage={false}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

