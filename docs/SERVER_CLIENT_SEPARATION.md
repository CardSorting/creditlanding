# Server and Client Component Separation

## Overview

This document outlines the complete separation of server and client components in the Next.js application, ensuring optimal performance and proper separation of concerns.

## Architecture

### Server Components (App Router Pages)

Server components are the default in Next.js App Router. They:
- Run only on the server
- Can directly access databases, file systems, and server-only APIs
- Don't send JavaScript to the client (reducing bundle size)
- Can export metadata, route configs, and generate static params

**Location**: `src/app/**/page.tsx`

**Key Characteristics**:
- No `'use client'` directive
- Can use `async/await` for data fetching
- Can export `metadata`, `dynamic`, `revalidate`, `fetchCache`
- Can await `params` and `searchParams` (Next.js 15+)

### Client Components

Client components:
- Run in the browser
- Can use React hooks (`useState`, `useEffect`, etc.)
- Can handle user interactions and browser APIs
- Must be explicitly marked with `'use client'`

**Location**: `src/pages/**/*.tsx` and `src/components/**/*.tsx`

**Key Characteristics**:
- Must have `'use client'` directive at the top
- Can use hooks, event handlers, browser APIs
- Cannot directly access server-only resources

## Separation Patterns

### 1. Page Components (Server Components)

All page components in `src/app/**/page.tsx` are server components:

```typescript
// ✅ Server Component
import type { Metadata } from 'next';
import ClientPage from '../../pages/ClientPage';
import { getMetadataForRoute, protectComponent } from '@/lib/routing/route-utils';

export const metadata: Metadata = getMetadataForRoute('/path');

export default async function Page({ params }: AsyncPageProps) {
  const resolvedParams = await params;
  return protectComponent('/path', <ClientPage id={resolvedParams.id} />);
}
```

### 2. Client Page Components

Actual page logic lives in `src/pages/**/*.tsx` as client components:

```typescript
// ✅ Client Component
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ClientPage({ id }: { id: string }) {
  const [data, setData] = useState(null);
  // ... client-side logic
}
```

### 3. Protection Pattern

Server components can wrap client components with protection:

```typescript
// Server component wraps client component
export default async function ProtectedPage({ params }: AsyncPageProps) {
  const resolvedParams = await params;
  // protectComponent returns JSX with ProtectedRoute (client component)
  return protectComponent('/path', <ClientPage id={resolvedParams.id} />);
}
```

## Fixed Components

### Converted to Server Components (App Router Pages)

The following page components were converted from client to server components:

#### App Router Pages (src/app/**/page.tsx)

1. **`src/app/orders/[orderId]/tracking/page.tsx`**
   - Removed `'use client'`
   - Changed from `use()` hook to `await params`
   - Added metadata export

2. **`src/app/orders/[orderId]/confirmation/page.tsx`**
   - Removed `'use client'`
   - Changed from `use()` hook to `await params`
   - Added metadata export

3. **`src/app/order/[setId]/page.tsx`**
   - Removed `'use client'`
   - Changed from `use()` hook to `await params`
   - Added metadata export

4. **`src/app/gallery/avatar/[id]/page.tsx`**
   - Removed `'use client'`
   - Changed from `use()` hook to `await params`
   - Added metadata export

5. **`src/app/drops/seller/[sellerId]/page.tsx`**
   - Removed `'use client'`
   - Changed from `use()` hook to `await params`
   - Added metadata export

6. **`src/app/drops/collection/[tokenId]/page.tsx`**
   - Removed `'use client'`
   - Changed from `use()` hook to `await params`
   - Added metadata export

7. **`src/app/admin/orders/[orderId]/page.tsx`**
   - Removed `'use client'`
   - Changed from `use()` hook to `await params`
   - Added metadata export

8. **`src/app/(public)/support/article/[id]/page.tsx`**
   - Removed `'use client'`
   - Changed from `use()` hook to `await params`
   - Added metadata export

### Added 'use client' to Components

The following components were missing the `'use client'` directive and have been fixed:

#### Components Using React Hooks
1. **`src/components/PageLayout.tsx`** - Uses `useIntersectionObserver` hook
2. **`src/components/ApiStatusBanner.tsx`** - Uses `useState` and `useEffect`
3. **`src/components/FileUploader.tsx`** - Uses `useState` and `useRef`
4. **`src/components/BookmarkButton.tsx`** - Uses `useState` and `useEffect`
5. **`src/components/CreditBalance.tsx`** - Uses `useState`, `useEffect`, and `useRef`
6. **`src/components/TableOfContents.tsx`** - Uses `useState` and `useEffect`
7. **`src/components/ReadingProgress.tsx`** - Uses `useState` and `useEffect`
8. **`src/components/DropCountdown.tsx`** - Uses `useState` and `useEffect`
9. **`src/components/ArticleFeedback.tsx`** - Uses `useState` and `useEffect`
10. **`src/components/MarkdownRenderer.tsx`** - Uses `useMemo` and `useState`

#### Components Using Browser APIs
11. **`src/components/ArticleStats.tsx`** - Uses localStorage utilities
12. **`src/components/SearchSuggestions.tsx`** - Uses localStorage utilities

#### Cart Components
13. **`src/components/cart/CartIcon.tsx`** - Uses `useState` and `useEffect`
14. **`src/components/cart/AddToCartButton.tsx`** - Uses `useState`

### Correctly Client Components

These components correctly remain as client components:

- **Error Boundaries**: `src/app/**/error.tsx` - Must be client components
- **Templates**: `src/app/**/template.tsx` - Use hooks for route transitions
- **Layouts with Client Logic**: `src/app/admin/layout.tsx` - Uses ProtectedRoute
- **Handler Pages**: `src/app/handler/[...path]/page.tsx` - Uses `usePathname`
- **API Docs Page**: `src/app/api-docs/page.tsx` - Uses `useState` and `useEffect`
- **Providers**: `src/app/providers.tsx` - Context providers must be client

## Best Practices

### ✅ Do

1. **Use Server Components by Default**
   - Start with server components, only add `'use client'` when needed

2. **Await Params in Server Components**
   ```typescript
   // ✅ Correct (Next.js 15+)
   export default async function Page({ params }: AsyncPageProps) {
     const resolvedParams = await params;
     return <Component id={resolvedParams.id} />;
   }
   ```

3. **Separate Concerns**
   - Server components: Data fetching, metadata, route config
   - Client components: Interactivity, state, browser APIs

4. **Use Server Actions for Mutations**
   ```typescript
   'use client';
   import { submitForm } from '@/lib/server-actions';
   ```

### ❌ Don't

1. **Don't Use `use()` Hook in Server Components**
   ```typescript
   // ❌ Wrong
   'use client';
   const params = use(paramsPromise);
   
   // ✅ Correct
   const params = await paramsPromise;
   ```

2. **Don't Import Server-Only Code in Client Components**
   ```typescript
   // ❌ Wrong
   'use client';
   import { prisma } from '@/lib/db/prisma';
   
   // ✅ Correct - Use API routes or server actions
   ```

3. **Don't Export Metadata from Client Components**
   ```typescript
   // ❌ Wrong
   'use client';
   export const metadata = { ... };
   
   // ✅ Correct - Export from server component
   ```

## File Structure

```
src/
├── app/                    # Server Components (App Router)
│   ├── page.tsx           # ✅ Server Component
│   ├── layout.tsx          # ✅ Server Component
│   ├── providers.tsx      # ⚠️ Client Component (context providers)
│   ├── error.tsx          # ⚠️ Client Component (error boundary)
│   ├── template.tsx       # ⚠️ Client Component (route transitions)
│   └── [route]/
│       └── page.tsx       # ✅ Server Component
├── pages/                  # Client Components (Page Logic)
│   └── *.tsx              # ⚠️ Client Components (all marked 'use client')
├── components/            # Mixed (Client Components)
│   └── *.tsx              # ⚠️ Client Components (marked 'use client' when needed)
└── lib/
    ├── server/            # Server-Only Code
    │   └── **/*.ts        # ✅ Never imported in client components
    └── server-actions.ts   # Server Actions ('use server')
```

## Verification

### ✅ No Server-Only Imports in Client Components

Verified that no client components import:
- `@/lib/server/**` modules
- `@server` aliases
- Prisma Client directly
- Database queries

**Exception**: Server actions (`@/lib/server-actions`) are correctly imported in client components - this is the proper pattern.

### ✅ All Hook-Using Components Marked

All components using React hooks (`useState`, `useEffect`, `useCallback`, `useMemo`, etc.) are properly marked with `'use client'`.

### ✅ All Browser API Components Marked

All components using browser APIs (`localStorage`, `window`, `document`, etc.) are properly marked with `'use client'`.

## Benefits

1. **Reduced Bundle Size**: Server components don't send JavaScript to client
2. **Better Performance**: Server-side rendering and data fetching
3. **SEO Friendly**: Metadata and content rendered on server
4. **Security**: Server-only code never exposed to client
5. **Type Safety**: Clear separation prevents accidental server code in client
6. **Proper Hydration**: Client components properly marked prevent hydration errors

## Migration Checklist

When creating new pages:

- [ ] Page component in `src/app/**/page.tsx` is a server component
- [ ] Uses `async` and `await params` (Next.js 15+)
- [ ] Exports `metadata` if needed
- [ ] Exports route config (`dynamic`, `revalidate`, etc.)
- [ ] Client logic moved to `src/pages/**/*.tsx` with `'use client'`
- [ ] No server-only imports in client components
- [ ] Uses server actions for mutations

## Related Documentation

- [Next.js Server Components](https://nextjs.org/docs/app/building-your-application/rendering/server-components)
- [Next.js Client Components](https://nextjs.org/docs/app/building-your-application/rendering/client-components)
- [Server Actions](https://nextjs.org/docs/app/building-your-application/data-fetching/server-actions-and-mutations)

