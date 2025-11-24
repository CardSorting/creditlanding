import { StackClientApp } from '@stackframe/react';
import { useRouter } from 'next/navigation';

// Validate environment variables
// Support both VITE_ and NEXT_PUBLIC_ prefixes for compatibility
const projectId = (process.env.NEXT_PUBLIC_STACK_PROJECT_ID || process.env.VITE_STACK_PROJECT_ID)?.trim() || '';
const publishableClientKey = (process.env.NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY || process.env.VITE_STACK_PUBLISHABLE_CLIENT_KEY)?.trim() || '';

// UUID validation regex (basic check)
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Helper function to validate Stack Auth configuration
function validateStackAuthConfig(): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!projectId) {
    errors.push('NEXT_PUBLIC_STACK_PROJECT_ID or VITE_STACK_PROJECT_ID is missing');
  } else if (!UUID_REGEX.test(projectId)) {
    errors.push(`STACK_PROJECT_ID has invalid format: "${projectId}". Project IDs must be UUIDs.`);
  }
  
  if (!publishableClientKey) {
    errors.push('NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY or VITE_STACK_PUBLISHABLE_CLIENT_KEY is missing');
  }
  
  if (errors.length > 0) {
    const errorMessage = 
      '\n\n⚠️  Stack Auth Configuration Error ⚠️\n\n' +
      errors.map(e => `  • ${e}`).join('\n') +
      '\n\nTo fix this:\n' +
      '1. Create a .env.local file in the project root (if it doesn\'t exist)\n' +
      '2. Add the following variables:\n' +
      '   NEXT_PUBLIC_STACK_PROJECT_ID=your-project-id-here\n' +
      '   NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY=your-publishable-key-here\n\n' +
      '3. Get these values from your Stack Auth dashboard\n' +
      '   (after provisioning Neon Auth if you haven\'t already)\n\n' +
      '4. Restart your development server after adding the variables\n\n' +
      'For more information, see the README.md file.\n';
    
    console.error(errorMessage);
  }
  
  return { isValid: errors.length === 0, errors };
}

const validation = validateStackAuthConfig();

// Only create StackClientApp if configuration is valid
// This prevents the "Invalid project ID" error by validating before instantiation
if (!validation.isValid) {
  // Throw a clear error with setup instructions
  throw new Error(
    `Stack Auth is not properly configured.\n\n${validation.errors.map(e => `  • ${e}`).join('\n')}\n\n` +
    'Please set NEXT_PUBLIC_STACK_PROJECT_ID and NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY in your .env.local file.\n' +
    'See README.md for setup instructions.'
  );
}

// Create StackClientApp with validated environment variables
// Note: redirectMethod will be set per-component using useRouter from next/navigation
export const stackClientApp = new StackClientApp({
  projectId: projectId!,
  publishableClientKey: publishableClientKey!,
  tokenStore: 'cookie',
  // redirectMethod will be handled in components using Next.js router
});

