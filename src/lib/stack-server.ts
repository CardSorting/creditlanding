import { StackServerApp } from '@stackframe/stack';

/**
 * Stack Server App instance for server-side authentication in Next.js API routes
 * This provides proper token verification and user management using Stack Auth
 */
export const stackServerApp = new StackServerApp({
  projectId: process.env.VITE_STACK_PROJECT_ID || process.env.NEXT_PUBLIC_STACK_PROJECT_ID || '',
  secretServerKey: process.env.STACK_SECRET_SERVER_KEY || '',
  tokenStore: 'cookie',
  urls: {
    signIn: '/handler/sign-in',
    signUp: '/handler/sign-up',
    signOut: '/handler/sign-out',
    afterSignIn: '/',
    afterSignOut: '/',
    afterSignUp: '/',
  },
});

