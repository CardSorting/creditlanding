# Next.js Structure Improvements - Comprehensive Guide

This document outlines the world-class Next.js structure improvements implemented in this project, following Next.js 15 best practices and conventions.

## 🎯 Key Improvements Implemented

### 1. Dynamic Route Params (Next.js 15 Compatibility)

**Issue**: Next.js 15 changed params to be Promises in some cases, requiring proper handling.

**Solution**: 
- Updated all dynamic routes to handle Promise params correctly
- Used `React.use()` hook for client components to unwrap Promise params
- Used `await` for server components

**Files Updated**:
- `src/app/drops/collection/[tokenId]/page.tsx`
- `src/app/gallery/avatar/[id]/page.tsx`
- `src/app/admin/orders/[orderId]/page.tsx`
- `src/app/orders/[orderId]/tracking/page.tsx`
- `src/app/order/[setId]/page.tsx`
- `src/app/(public)/support/article/[id]/page.tsx`
- `src/app/support/article/[id]/page.tsx`
- `src/app/orders/[orderId]/confirmation/page.tsx`
- `src/app/drops/seller/[sellerId]/page.tsx`

**Pattern**:
```tsx
// Client Component
import { use } from 'react';

export default function Page({ params }: PageProps<Params>) {
  const resolvedParams = params instanceof Promise ? use(params) : params;
  const { id } = resolvedParams;
  // ...
}

// Server Component
export default async function Page({ params }: AsyncPageProps<Params>) {
  const { id } = await params;
  // ...
}
```

### 2. Metadata Handling

**Issue**: Client components cannot export metadata directly.

**Solution**:
- Converted page components to server components where possible
- Server components wrap client components (ProtectedRoute, page content)
- Metadata exported from server component wrapper
- Created `generateMetadata` functions for dynamic routes

**Files Updated**:
- `src/app/marketplace/page.tsx`
- `src/app/designer/page.tsx`
- `src/app/gallery/page.tsx`
- `src/app/cart/page.tsx`
- `src/app/checkout/page.tsx`
- `src/app/credits/page.tsx`
- `src/app/orders/page.tsx`
- `src/app/drops/page.tsx`
- `src/app/avatarforge/create/page.tsx`

**Pattern**:
```tsx
// Server Component (exports metadata)
import type { Metadata } from 'next';
import { ProtectedRoute } from '../../components/ProtectedRoute';
import ClientPage from '../../pages/ClientPage';

export const metadata: Metadata = {
  title: 'Page Title | GALX',
  description: 'Page description',
};

export default function Page() {
  return (
    <ProtectedRoute>
      <ClientPage />
    </ProtectedRoute>
  );
}
```

### 3. Route Segment Configuration

**Improvement**: Added proper route segment configs to all routes for optimal caching and performance.

**Configurations Added**:
- `dynamic`: Controls static vs dynamic rendering
- `revalidate`: ISR revalidation time
- `fetchCache`: Cache strategy for data fetching
- `dynamicParams`: Whether to allow dynamic params not generated at build time

**Examples**:
```tsx
// Static page
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-static';
export const revalidate: RouteSegmentConfig['revalidate'] = false;

// Dynamic page with ISR
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 300; // 5 minutes
export const fetchCache: RouteSegmentConfig['fetchCache'] = 'default-cache';

// Always fresh (user-specific)
export const dynamic: RouteSegmentConfig['dynamic'] = 'force-dynamic';
export const revalidate: RouteSegmentConfig['revalidate'] = 0;
export const fetchCache: RouteSegmentConfig['fetchCache'] = 'default-no-store';
```

### 4. Server-Side Auth Utilities

**Created**: `src/lib/auth-server.ts`

**Purpose**: Provides server-side authentication utilities for Server Components, Server Actions, and Route Handlers.

**Functions**:
- `getServerAuthStatus()`: Check auth status from cookies
- `isAuthenticated()`: Check if user is authenticated
- `requireAuth()`: Require authentication (redirects if not)
- `getUserRole()`: Get user role
- `requireRole()`: Require specific role

**Usage**:
```tsx
import { requireAuth } from '@/lib/auth-server';

export default async function ProtectedPage() {
  await requireAuth();
  // Page content
}
```

### 5. Type Safety Improvements

**Created**: Enhanced `src/types/next.ts` with:
- `PageProps<T>`: For pages with params (supports both Promise and non-Promise)
- `AsyncPageProps<T>`: For async server components (Next.js 15)
- `MetadataGenerator`: Type for metadata generation functions
- `RouteSegmentConfig`: Type for route segment configuration

### 6. Metadata Generation Utilities

**Created**: `src/lib/generate-metadata.ts`

**Purpose**: Provides utilities for generating metadata in dynamic routes.

**Functions**:
- `createMetadataGenerator()`: Creates a metadata generator function
- `generateArticleMetadata()`: Generates metadata for articles

## 📁 File Structure Best Practices

### Route Organization

```
src/app/
├── layout.tsx              # Root layout (server component)
├── page.tsx                # Home page (server component)
├── loading.tsx             # Global loading UI
├── error.tsx               # Global error boundary
├── not-found.tsx          # 404 page
├── global-error.tsx       # Root error boundary
├── template.tsx           # Root template (for transitions)
├── providers.tsx          # Client providers wrapper
├── (auth)/                # Route group for auth pages
│   ├── layout.tsx
│   ├── sign-in/
│   │   └── page.tsx
│   └── sign-up/
│       └── page.tsx
├── (public)/              # Route group for public pages
│   ├── layout.tsx
│   ├── privacy/
│   ├── terms/
│   └── support/
├── admin/                 # Admin routes
│   ├── layout.tsx
│   ├── loading.tsx
│   ├── template.tsx
│   └── [routes]/
├── marketplace/           # Feature routes
│   ├── page.tsx
│   └── loading.tsx
└── [dynamic-routes]/      # Dynamic routes
    └── [id]/
        └── page.tsx
```

### Component Organization

- **Server Components**: Default - use for pages, layouts, and data fetching
- **Client Components**: Marked with `'use client'` - use for interactivity, hooks, browser APIs
- **Pattern**: Server component wrapper → Client component (ProtectedRoute) → Client component (Page content)

## 🔧 Configuration Improvements

### Next.js Config (`next.config.js`)

- ✅ React Strict Mode enabled
- ✅ SWC minification enabled
- ✅ Image optimization configured
- ✅ Security headers added
- ✅ Package imports optimized
- ✅ Server actions configured
- ✅ Standalone output for deployment

### Middleware (`src/middleware.ts`)

- ✅ Route protection logic
- ✅ Legacy route redirects
- ✅ Public route handling
- ✅ Health check bypass

## 🚀 Performance Optimizations

1. **Font Optimization**: Using `next/font` for self-hosted fonts
2. **Image Optimization**: Next.js Image component with proper configuration
3. **Code Splitting**: Automatic via Next.js App Router
4. **ISR**: Implemented where appropriate (marketplace, drops)
5. **Caching**: Proper cache strategies per route type

## 📝 Best Practices Followed

1. ✅ Server Components by default
2. ✅ Client Components only when needed
3. ✅ Proper metadata exports
4. ✅ Route segment configuration
5. ✅ Type safety with TypeScript
6. ✅ Error boundaries at multiple levels
7. ✅ Loading states for better UX
8. ✅ SEO optimization (sitemap, robots.txt, metadata)
9. ✅ Security headers
10. ✅ Accessibility considerations

## 🔄 Migration Notes

### From Client to Server Components

When converting client components to server components:

1. Remove `'use client'` directive
2. Add metadata export
3. Add route segment configs
4. Ensure child components that need interactivity remain client components
5. Use `React.use()` for Promise params in remaining client components

### Dynamic Routes

For dynamic routes in Next.js 15:

1. Use `AsyncPageProps` type for server components
2. Use `PageProps` type for client components
3. Await params in server components: `const { id } = await params;`
4. Use `React.use()` in client components: `const resolvedParams = params instanceof Promise ? use(params) : params;`

## 📚 Resources

- [Next.js 15 Documentation](https://nextjs.org/docs)
- [Next.js App Router](https://nextjs.org/docs/app)
- [Server Components](https://nextjs.org/docs/app/building-your-application/rendering/server-components)
- [Metadata API](https://nextjs.org/docs/app/building-your-application/optimizing/metadata)
- [Route Segment Config](https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config)

## ✅ Checklist

- [x] Dynamic route params handling (Next.js 15)
- [x] Metadata exports for all pages
- [x] Route segment configurations
- [x] Server-side auth utilities
- [x] Type safety improvements
- [x] Metadata generation utilities
- [x] Loading states (comprehensive - all major routes)
- [x] Error boundaries (route-level and global)
- [x] SEO optimization
- [x] GenerateMetadata for all dynamic routes
- [x] Route segment configs for all routes
- [x] Next.js 15 async params handling
- [ ] Route duplication cleanup (legacy routes handled via middleware redirects)
- [ ] GenerateStaticParams for pre-renderable routes (pending)
- [ ] Enhanced middleware with Stack Auth (pending)
- [ ] Server Actions implementation (pending)
- [ ] Suspense boundaries (pending)

## 🎯 Next Steps

1. **GenerateStaticParams**: Add for routes that can be pre-rendered at build time
2. **Middleware Enhancement**: Integrate Stack Auth for server-side route protection
3. **Server Actions**: Implement Next.js Server Actions for form submissions
4. **Suspense Boundaries**: Add explicit Suspense for better streaming
5. **Parallel Routes**: Consider for modals and dialogs (if needed)
6. **Intercepting Routes**: Consider for modal overlays (if needed)

## 📊 Recent Improvements (Latest Session)

### Completed ✅

1. **Added Loading States**: Created `loading.tsx` files for:
   - `/cart/loading.tsx`
   - `/checkout/loading.tsx`
   - `/credits/loading.tsx`
   - `/orders/loading.tsx`
   - `/drops/loading.tsx`
   - `/gallery/loading.tsx`
   - `/avatarforge/create/loading.tsx`

2. **Added Error Boundaries**: Created `error.tsx` files for:
   - `/cart/error.tsx`
   - `/checkout/error.tsx`
   - `/orders/error.tsx`

3. **Added GenerateMetadata**: Created metadata generators for all dynamic routes:
   - `/drops/collection/[tokenId]/metadata.ts`
   - `/gallery/avatar/[id]/metadata.ts`
   - `/orders/[orderId]/tracking/metadata.ts`
   - `/orders/[orderId]/confirmation/metadata.ts`
   - `/order/[setId]/metadata.ts`
   - `/admin/orders/[orderId]/metadata.ts`
   - `/drops/seller/[sellerId]/metadata.ts`

4. **Enhanced Route Segment Configs**: Added missing configs to:
   - `/drops/seller/[sellerId]/page.tsx`
   - `/orders/[orderId]/confirmation/page.tsx`

5. **Updated Dynamic Routes**: All dynamic routes now export `generateMetadata` properly

See `NEXTJS_DEEP_STRUCTURE_IMPROVEMENTS.md` for comprehensive details.
