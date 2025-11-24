# Next.js Image Migration Guide

## Overview

This document provides a comprehensive guide for migrating images to use Next.js `OptimizedImage` component for better performance, SEO, and user experience.

**Status**: Infrastructure ready, migration needed
**Component**: `src/lib/image.tsx` - `OptimizedImage` component
**Current Usage**: Custom lazy loading components (`LazyImage`, `LazyArtImage`)

---

## Current Image Components

### 1. **OptimizedImage** ✅ Ready
**Location**: `src/lib/image.tsx`
**Status**: Production-ready, fully implemented
**Features**:
- Next.js Image optimization (AVIF, WebP)
- Automatic lazy loading
- Error handling with fallbacks
- Loading states with skeleton UI
- Support for data URLs and external images
- Priority loading option

### 2. **LazyImage** ⚠️ Uses `<img>` tag
**Location**: `src/components/gallery/LazyImage.tsx`
**Status**: Custom Intersection Observer implementation
**Usage**: Gallery, AvatarDetail pages
**Migration**: Can be replaced with `OptimizedImage`

### 3. **LazyArtImage** ⚠️ Uses `<img>` tag
**Location**: `src/components/avatarforge/LazyArtImage.tsx`
**Status**: Custom Intersection Observer implementation
**Usage**: LandingStep, AvatarForge pages
**Migration**: Can be replaced with `OptimizedImage`

### 4. **Direct `<img>` Tags** ⚠️ Found in:
- `src/pages/TokenDetail.tsx` - Token thumbnails
- Various components with inline images

---

## Migration Strategy

### Phase 1: High-Priority Images (Above-the-Fold)

**Target**: Images visible immediately on page load
**Priority**: `priority={true}`

**Candidates**:
1. Hero images on landing pages
2. Featured avatars/designs
3. Main product images
4. Logo and branding images

**Example Migration**:
```tsx
// Before
<img src={imageUrl} alt="Description" className="w-full h-full" />

// After
import { OptimizedImage } from '@/lib/image';

<OptimizedImage
  src={imageUrl}
  alt="Description"
  width={800}
  height={600}
  priority={true}
  className="w-full h-full"
/>
```

### Phase 2: Replace Custom Lazy Components

**Target**: `LazyImage` and `LazyArtImage` components
**Approach**: Replace with `OptimizedImage` which has built-in lazy loading

**Example Migration**:
```tsx
// Before
<LazyImage
  src={avatar.outputImageUrl}
  alt="Avatar"
  className="w-full h-full"
  onLoad={() => setImageLoaded(true)}
/>

// After
import { OptimizedImage } from '@/lib/image';

<OptimizedImage
  src={avatar.outputImageUrl}
  alt="Avatar"
  fill={true}
  className="w-full h-full"
  onLoad={() => setImageLoaded(true)}
/>
```

### Phase 3: Gallery and Grid Images

**Target**: Images in galleries, grids, and lists
**Priority**: `priority={false}` (default lazy loading)

**Example Migration**:
```tsx
// Before
<img
  src={design.image_data_url}
  alt={design.name}
  className="h-full w-full object-cover"
/>

// After
<OptimizedImage
  src={design.image_data_url}
  alt={design.name}
  width={400}
  height={400}
  className="h-full w-full object-cover"
/>
```

---

## Migration Checklist

### High Priority
- [ ] Hero images on landing pages
- [ ] Featured avatars/designs
- [ ] Main product images
- [ ] Logo and branding images

### Medium Priority
- [ ] Replace `LazyImage` component usage
- [ ] Replace `LazyArtImage` component usage
- [ ] Gallery images
- [ ] Avatar detail pages
- [ ] Token detail pages

### Low Priority
- [ ] Thumbnail images
- [ ] Icon images (if large)
- [ ] Background images (if applicable)

---

## Component-by-Component Migration

### 1. **LazyImage Component**

**Current**: `src/components/gallery/LazyImage.tsx`
**Usage**: Gallery, AvatarDetail pages
**Migration**: Replace with `OptimizedImage`

**Files to Update**:
- `src/pages/AvatarDetail.tsx`
- `src/components/gallery/AvatarCard.tsx`

**Migration Steps**:
1. Replace `LazyImage` import with `OptimizedImage`
2. Update props to match `OptimizedImage` API
3. Use `fill={true}` for aspect-ratio containers
4. Remove custom Intersection Observer logic (handled by Next.js)

### 2. **LazyArtImage Component**

**Current**: `src/components/avatarforge/LazyArtImage.tsx`
**Usage**: LandingStep, AvatarForge pages
**Migration**: Replace with `OptimizedImage`

**Files to Update**:
- `src/components/avatarforge/LandingStep.tsx`

**Migration Steps**:
1. Replace `LazyArtImage` import with `OptimizedImage`
2. Update props to match `OptimizedImage` API
3. Use `fill={true}` for aspect-ratio containers
4. Remove custom Intersection Observer logic

### 3. **TokenDetail Page**

**Current**: Direct `<img>` tags
**Location**: `src/pages/TokenDetail.tsx`
**Migration**: Replace with `OptimizedImage`

**Specific Updates**:
- Main token image (line ~274)
- Thumbnail images (line ~323)

### 4. **LandingStep Component**

**Current**: `LazyArtImage` for style gallery
**Location**: `src/components/avatarforge/LandingStep.tsx`
**Migration**: Replace with `OptimizedImage`

**Specific Updates**:
- Art style gallery images (line ~278)
- Showcase comparison images (line ~397)
- Social wall avatars (line ~593)

---

## OptimizedImage API Reference

### Props

```typescript
interface OptimizedImageProps {
  src: string;                    // Required: Image URL
  alt: string;                    // Required: Alt text
  width?: number;                 // Optional: Image width
  height?: number;                // Optional: Image height
  fill?: boolean;                 // Optional: Fill container (default: false)
  priority?: boolean;             // Optional: Priority loading (default: false)
  quality?: number;               // Optional: Image quality 1-100 (default: 85)
  placeholder?: 'blur' | 'empty'; // Optional: Placeholder type
  blurDataURL?: string;           // Optional: Blur placeholder data URL
  fallback?: React.ReactNode;     // Optional: Fallback component
  className?: string;              // Optional: CSS classes
  onLoad?: () => void;            // Optional: Load callback
  onError?: () => void;           // Optional: Error callback
}
```

### Usage Examples

#### 1. Fixed Dimensions
```tsx
<OptimizedImage
  src="/image.jpg"
  alt="Description"
  width={800}
  height={600}
  priority={true}
/>
```

#### 2. Fill Container
```tsx
<div className="relative w-full h-64">
  <OptimizedImage
    src="/image.jpg"
    alt="Description"
    fill={true}
    className="object-cover"
  />
</div>
```

#### 3. With Fallback
```tsx
<OptimizedImage
  src="/image.jpg"
  alt="Description"
  width={800}
  height={600}
  fallback={<div>Image failed to load</div>}
/>
```

#### 4. Priority Loading (Above-the-Fold)
```tsx
<OptimizedImage
  src="/hero.jpg"
  alt="Hero image"
  width={1920}
  height={1080}
  priority={true}
  quality={90}
/>
```

---

## Benefits of Migration

### Performance
- ✅ Automatic image optimization (AVIF, WebP)
- ✅ Responsive images for different screen sizes
- ✅ Lazy loading by default
- ✅ Reduced bandwidth usage
- ✅ Faster page loads

### SEO
- ✅ Better Core Web Vitals scores
- ✅ Improved Largest Contentful Paint (LCP)
- ✅ Better search engine rankings

### User Experience
- ✅ Smooth loading transitions
- ✅ Skeleton UI during loading
- ✅ Graceful error handling
- ✅ Better perceived performance

---

## Migration Best Practices

### 1. **Always Provide Dimensions**
```tsx
// ✅ Good
<OptimizedImage
  src="/image.jpg"
  alt="Description"
  width={800}
  height={600}
/>

// ⚠️ Avoid (causes layout shift)
<OptimizedImage
  src="/image.jpg"
  alt="Description"
  fill={true}
/>
```

### 2. **Use Priority for Above-the-Fold Images**
```tsx
// ✅ Good - Hero image
<OptimizedImage
  src="/hero.jpg"
  alt="Hero"
  width={1920}
  height={1080}
  priority={true}
/>

// ✅ Good - Below-the-fold image
<OptimizedImage
  src="/gallery.jpg"
  alt="Gallery"
  width={400}
  height={400}
  priority={false} // Default
/>
```

### 3. **Handle Data URLs**
```tsx
// ✅ Good - OptimizedImage handles data URLs automatically
<OptimizedImage
  src="data:image/png;base64,..."
  alt="Generated image"
  width={800}
  height={600}
/>
```

### 4. **Use Fill for Aspect Ratio Containers**
```tsx
// ✅ Good
<div className="relative aspect-square">
  <OptimizedImage
    src="/image.jpg"
    alt="Description"
    fill={true}
    className="object-cover"
  />
</div>
```

---

## Testing Checklist

After migration, verify:
- [ ] Images load correctly
- [ ] No layout shift (CLS)
- [ ] Proper lazy loading behavior
- [ ] Error handling works
- [ ] Loading states display correctly
- [ ] Performance improvements (LCP, FCP)
- [ ] Responsive images work on mobile
- [ ] Data URLs still work
- [ ] External images still work

---

## Performance Metrics

### Expected Improvements

- **Largest Contentful Paint (LCP)**: 20-30% improvement
- **First Contentful Paint (FCP)**: 15-25% improvement
- **Cumulative Layout Shift (CLS)**: Reduced to near-zero
- **Bandwidth Usage**: 30-50% reduction
- **Image Load Time**: 40-60% faster

---

## Rollback Plan

If issues occur:
1. Revert to previous image components
2. Check Next.js Image configuration
3. Verify image URLs are accessible
4. Check for CORS issues with external images
5. Verify image formats are supported

---

## Next Steps

1. ✅ Create migration guide (DONE)
2. ⏳ Migrate high-priority images
3. ⏳ Replace `LazyImage` component
4. ⏳ Replace `LazyArtImage` component
5. ⏳ Migrate gallery images
6. ⏳ Test and verify improvements
7. ⏳ Monitor performance metrics

---

## Conclusion

The `OptimizedImage` component is ready for use. The migration should be done systematically, starting with high-priority above-the-fold images, then moving to custom lazy loading components, and finally to gallery and grid images.

**Status**: Infrastructure ready ✅
**Next Step**: Begin Phase 1 migration (high-priority images)

---

**Last Updated**: 2024
**Next Review**: After Phase 1 migration

