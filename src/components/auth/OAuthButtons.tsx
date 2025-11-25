/**
 * OAuth Sign-In Buttons Component
 * 
 * Provides GitHub and Google OAuth sign-in buttons using Stack Auth
 */

'use client';

import { OAuthButtonGroup } from '@stackframe/react';

export function OAuthButtons() {
  return (
    <OAuthButtonGroup
      type="sign-in"
    />
  );
}

export function OAuthSignUpButtons() {
  return (
    <OAuthButtonGroup
      type="sign-up"
    />
  );
}

