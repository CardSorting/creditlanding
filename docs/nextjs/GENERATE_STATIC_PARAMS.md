# Generate Static Params Guide

## Overview

`generateStaticParams` allows you to pre-render dynamic routes at build time, improving performance and SEO. This guide explains when and how to use it in this Next.js project.

## When to Use Generate Static Params

### ✅ Good Candidates

1. **Support Articles** - Stable content that doesn't change frequently
2. **Featured/Popular Content** - Pre-render popular items for better performance
3. **Public Content** - Content that doesn't require authentication
4. **Limited Sets** - When you have a manageable number of items (< 1000)

### ❌ Not Ideal For

1. **User-Specific Routes** - Routes that require authentication
2. **Frequently Changing Data** - Use ISR instead
3. **Unlimited Sets** - When you have thousands of items
4. **Real-Time Data** - Use dynamic rendering instead

## Implementation Pattern

### 1. Create generate-static-params.ts

```tsx
// src/app/[route]/[id]/generate-static-params.ts
import { generateArticleParams } from '@/lib/generate-static-params';

export async function generateStaticParams() {
  return await generateArticleParams();
}
```

### 2. Export from Page

```tsx
// src/app/[route]/[id]/page.tsx
import { generateStaticParams } from './generate-static-params';

export { generateStaticParams };
```

### 3. Configure Route Segment

```tsx
// Use 'auto' to allow static generation while supporting dynamic params
export const dynamic: RouteSegmentConfig['dynamic'] = 'auto';
export const dynamicParams = true; // Allow params not generated at build time
```

## Utilities

### Available Functions

Located in `src/lib/generate-static-params.ts`:

- `generateDropTokenParams()` - For drop collection tokens
- `generateAvatarParams()` - For avatar gallery
- `generateSellerParams()` - For seller drops
- `generateArticleParams()` - For support articles
- `limitStaticParams()` - Limit params to prevent excessive build times
- `generateStaticParamsWithFallback()` - Error handling wrapper

### Usage Example

```tsx
import { generateArticleParams, limitStaticParams } from '@/lib/generate-static-params';

export async function generateStaticParams() {
  const params = await generateArticleParams();
  return limitStaticParams(params, 100); // Limit to 100 items
}
```

## Configuration

### Route Segment Config

```tsx
// Static generation enabled
export const dynamic = 'auto'; // Allows static + dynamic
export const dynamicParams = true; // Allow dynamic params not in generateStaticParams
export const revalidate = 3600; // ISR revalidation time
```

### Build Time Considerations

- **Limit Params**: Use `limitStaticParams()` to prevent excessive build times
- **Featured Only**: Pre-render only popular/featured items
- **Error Handling**: Always handle errors gracefully
- **Fallback**: Return empty array on error to allow dynamic rendering

## Current Implementation

### ✅ Implemented

1. **Support Articles** (`src/app/(public)/support/article/[id]/generate-static-params.ts`)
   - Pre-renders all published articles
   - Good candidate as articles are stable

2. **Drop Tokens** (`src/app/drops/collection/[tokenId]/generate-static-params.ts`)
   - Pre-renders featured/popular tokens (limited to 50)
   - Uses `dynamicParams = true` for other tokens

3. **Avatar Gallery** (`src/app/gallery/avatar/[id]/generate-static-params.ts`)
   - Pre-renders featured avatars (limited to 50)
   - Uses `dynamicParams = true` for other avatars

### 📋 Future Candidates

- Seller drops (if seller list is manageable)
- Popular marketplace listings
- Featured design sets

## Best Practices

1. **Always Set `dynamicParams = true`** - Ensures all routes are accessible
2. **Limit Build-Time Params** - Use `limitStaticParams()` to prevent long builds
3. **Handle Errors** - Return empty array on error, not throw
4. **Use ISR for Updates** - Combine with `revalidate` for fresh content
5. **Monitor Build Times** - Adjust limits based on build performance

## Performance Impact

### Benefits

- ✅ Faster page loads (pre-rendered HTML)
- ✅ Better SEO (crawlers see content immediately)
- ✅ Reduced server load (static files served from CDN)

### Trade-offs

- ⚠️ Longer build times (more pages to generate)
- ⚠️ Storage requirements (more static files)
- ⚠️ Less flexibility (requires rebuild for new content)

## Troubleshooting

### Build Fails

**Problem**: Build fails when fetching params

**Solution**: Add error handling:
```tsx
export async function generateStaticParams() {
  try {
    return await fetchParams();
  } catch (error) {
    console.warn('Failed to generate static params:', error);
    return []; // Return empty array to allow dynamic rendering
  }
}
```

### Too Many Params

**Problem**: Build takes too long

**Solution**: Limit params:
```tsx
import { limitStaticParams } from '@/lib/generate-static-params';

export async function generateStaticParams() {
  const params = await fetchAllParams();
  return limitStaticParams(params, 50); // Limit to 50
}
```

### Missing Routes

**Problem**: Some routes return 404

**Solution**: Ensure `dynamicParams = true`:
```tsx
export const dynamicParams = true; // Allow dynamic params
```

## References

- [Next.js generateStaticParams](https://nextjs.org/docs/app/api-reference/functions/generate-static-params)
- [Dynamic Routes](https://nextjs.org/docs/app/building-your-application/routing/dynamic-routes)
- [Route Segment Config](https://nextjs.org/docs/app/api-reference/file-conventions/route-segment-config)

