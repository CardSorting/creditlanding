# Next.js Best Practices Implementation Guide

This document outlines the world-class Next.js structure, methodologies, and conventions implemented in this project.

## 🏗️ Project Structure

### App Router Organization

```
src/app/
├── layout.tsx              # Root layout (server component)
├── page.tsx                # Home page
├── loading.tsx             # Global loading UI
├── error.tsx               # Global error boundary
├── not-found.tsx          # 404 page
├── global-error.tsx       # Global error boundary (catches root errors)
├── providers.tsx          # Client providers wrapper
├── (auth)/                # Route group for auth pages
│   ├── signin/
│   ├── signup/
│   ├── sign-in/
│   └── sign-up/
├── (public)/              # Route group for public pages
│   ├── privacy/
│   ├── terms/
│   └── support/
├── admin/                 # Admin routes with layout
│   ├── layout.tsx
│   ├── loading.tsx
│   └── [routes]/
├── marketplace/           # Feature routes
│   ├── page.tsx
│   └── loading.tsx
└── [other routes]/
```

## ✅ Implemented Best Practices

### 1. **Server vs Client Components**

- **Server Components by Default**: All pages start as server components unless they need interactivity
- **Client Components**: Marked with `'use client'` directive only when needed
- **Pattern**: Keep server components at the top level, use client components for interactive parts

```tsx
// ✅ Good: Server component (default)
export default function Page() {
  return <ServerContent />;
}

// ✅ Good: Client component when needed
'use client';
export default function InteractivePage() {
  const [state, setState] = useState();
  return <InteractiveContent />;
}
```

### 2. **Font Optimization**

- **Using `next/font`**: Self-hosts fonts and optimizes loading
- **Font Variables**: CSS variables for easy theming
- **Preload**: Automatic font preloading

```tsx
// src/lib/fonts.ts
import { Space_Grotesk, Manrope } from 'next/font/google';

export const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});
```

### 3. **Metadata & SEO**

- **Static Metadata**: Exported from page components
- **Dynamic Metadata**: Using `generateMetadata` function
- **Metadata Utility**: Centralized metadata generation (`src/lib/metadata.ts`)
- **Sitemap**: Auto-generated via `sitemap.ts`
- **Robots.txt**: Auto-generated via `robots.ts`

### 4. **Loading States**

- **Route-level Loading**: `loading.tsx` files for each route
- **Suspense Boundaries**: Automatic with loading.tsx
- **Loading UI**: Consistent loading indicators

```tsx
// app/marketplace/loading.tsx
export default function MarketplaceLoading() {
  return <LoadingUI />;
}
```

### 5. **Error Handling**

- **Error Boundaries**: `error.tsx` for route-level errors
- **Global Error**: `global-error.tsx` for root-level errors
- **404 Handling**: `not-found.tsx` for unmatched routes
- **Error Recovery**: Reset functionality in error boundaries

### 6. **Middleware**

- **Edge Runtime**: Runs on the edge before request completion
- **Route Protection**: Authentication checks
- **Redirects**: URL rewriting and redirects
- **Performance**: Runs before page rendering

```tsx
// src/middleware.ts
export function middleware(request: NextRequest) {
  // Route protection, redirects, etc.
}
```

### 7. **Route Groups**

- **Organization**: `(auth)` and `(public)` groups for logical grouping
- **No URL Impact**: Parentheses don't affect URL structure
- **Shared Layouts**: Can share layouts within groups

### 8. **API Routes**

- **Route Handlers**: Using `route.ts` for API endpoints
- **Type Safety**: TypeScript for request/response types
- **Edge Runtime**: Optional edge runtime for better performance

```tsx
// app/health/route.ts
export async function GET() {
  return NextResponse.json({ status: 'healthy' });
}
```

### 9. **Manifest & PWA**

- **Web Manifest**: `manifest.ts` for PWA support
- **Icons**: Proper icon sizes for different devices
- **Theme Colors**: Consistent branding

### 10. **Performance Optimizations**

- **Image Optimization**: Using `next/image` (when implemented)
- **Font Optimization**: Self-hosted fonts with `next/font`
- **Code Splitting**: Automatic with App Router
- **Streaming**: Server Components stream by default
- **Standalone Output**: Optimized Docker builds

## 📋 Conventions

### File Naming

- `page.tsx` - Page component
- `layout.tsx` - Layout component
- `loading.tsx` - Loading UI
- `error.tsx` - Error boundary
- `not-found.tsx` - 404 page
- `route.ts` - API route handler
- `template.tsx` - Template component (when needed)

### Component Patterns

1. **Server Components First**: Default to server components
2. **Client Components**: Only when needed (hooks, interactivity)
3. **Composition**: Compose server and client components
4. **Data Fetching**: Server components fetch data directly

### Metadata Patterns

```tsx
// Static metadata
export const metadata: Metadata = {
  title: 'Page Title | GALX',
  description: 'Page description',
};

// Dynamic metadata
export async function generateMetadata({ params }): Promise<Metadata> {
  return {
    title: `Dynamic Title ${params.id}`,
  };
}
```

### Route Protection

- **Middleware**: First line of defense (edge)
- **ProtectedRoute Component**: Client-side protection
- **Server Actions**: Server-side validation (when implemented)

## 🚀 Next Steps (Future Improvements)

1. **Server Actions**: Replace API routes with server actions where appropriate
2. **Streaming**: Implement streaming for data-heavy pages
3. **Parallel Routes**: Use for complex layouts (modals, dashboards)
4. **Intercepting Routes**: For modals and overlays
5. **Image Optimization**: Migrate all images to `next/image`
6. **Dynamic Imports**: Lazy load heavy components
7. **ISR**: Implement Incremental Static Regeneration for marketplace
8. **Edge Functions**: Move more logic to edge runtime

## 📚 Resources

- [Next.js App Router Documentation](https://nextjs.org/docs/app)
- [Next.js Best Practices](https://nextjs.org/docs/app/building-your-application/routing)
- [React Server Components](https://react.dev/blog/2023/03/22/react-labs-what-we-have-been-working-on-march-2023)

## 🎯 Key Principles

1. **Server First**: Prefer server components
2. **Progressive Enhancement**: Start with server, add client features as needed
3. **Performance**: Optimize for Core Web Vitals
4. **SEO**: Proper metadata and semantic HTML
5. **Accessibility**: WCAG compliance
6. **Type Safety**: Full TypeScript coverage
7. **Developer Experience**: Clear structure and conventions

