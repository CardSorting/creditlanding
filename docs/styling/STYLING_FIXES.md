# Knowledge Base Styling Implementation Guide

## Overview
This document outlines all styling fixes and implementations for the knowledge base components to ensure proper rendering with Tailwind CSS v4.

## Fixed Issues

### 1. Line Clamp Utilities
- **Issue**: `line-clamp-*` classes not working properly
- **Fix**: Added custom CSS utilities in `@layer utilities` with both `-webkit-line-clamp` and standard `line-clamp` properties
- **Location**: `src/styles.css` lines 30-50
- **Usage**: Used in `ArticlePreviewCard`, `RecentlyViewedArticles`, `ArticleCollection`, and `ArticleDetail` components

### 2. Animation Classes
- **Issue**: Custom `fadeIn` animation not recognized
- **Fix**: 
  - Added `fadeIn` keyframe animation to `src/styles.css`
  - Added `fadeIn` animation to Tailwind config (`tailwind.config.js`)
  - Created `.animate-fadeIn` utility class
- **Location**: 
  - `src/styles.css` lines 52-62, 67-69
  - `tailwind.config.js` lines 45, 109-112
- **Usage**: Used in `ArticlePreviewCard` component

### 3. Scroll Margin
- **Issue**: `scroll-mt-20` class not working
- **Fix**: Added custom `.scroll-mt-20` utility class with inline styles as fallback
- **Location**: `src/styles.css` line 75
- **Usage**: Used in `MarkdownRenderer` component for heading anchors

### 4. Prose Classes
- **Issue**: `prose` classes from Tailwind Typography plugin not available
- **Fix**: Removed `prose` classes, using custom `.markdown-content` styles instead
- **Location**: `src/pages/ArticleDetail.tsx` line 311
- **Note**: Custom markdown styles are defined in `src/styles.css` starting at line 8611

### 5. Backdrop Blur
- **Issue**: Ensuring backdrop blur works across browsers
- **Fix**: Added explicit `.backdrop-blur` utility with `-webkit-backdrop-filter` fallback
- **Location**: `src/styles.css` lines 81-84

### 6. Pointer Events
- **Issue**: Ensuring pointer-events utilities work correctly
- **Fix**: Added explicit `.pointer-events-none` and `.pointer-events-auto` utilities
- **Location**: `src/styles.css` lines 91-97

## Component-Specific Styling

### ArticlePreviewCard
- Uses `animate-fadeIn` for smooth preview appearance
- Uses inline styles for line-clamp (fallback)
- Proper z-index and positioning for overlay

### MarkdownRenderer
- Custom code block styling with copy buttons
- Inline code with hover copy functionality
- Proper heading anchors with scroll margin

### RecentlyViewedArticles
- Line-clamp utilities for text truncation
- Proper hover states and transitions

### ArticleCollection
- Gradient backgrounds with proper opacity
- Line-clamp for article descriptions

### ArticleDetail
- Removed prose classes
- Custom markdown content styling
- Proper spacing and typography

## Tailwind Configuration

### Animations
All animations are properly configured in `tailwind.config.js`:
- `fadeIn`: Custom animation for preview cards
- Standard animations: `pulse`, `spin`, `bounce`, etc.

### Keyframes
All keyframes are defined in both:
- `tailwind.config.js` (for Tailwind classes)
- `src/styles.css` (for direct CSS usage)

## CSS Layer Structure

```css
@layer utilities {
  /* Custom utilities */
  .line-clamp-1, .line-clamp-2, .line-clamp-3
  .animate-fadeIn
  .scroll-mt-20
  .backdrop-blur
  .pointer-events-none/auto
}
```

## Browser Compatibility

All fixes include:
- WebKit prefixes where needed (`-webkit-line-clamp`, `-webkit-backdrop-filter`)
- Standard properties for modern browsers
- Fallbacks for older browsers

## Testing Checklist

- [x] Line clamp works on all text elements
- [x] Animations play smoothly
- [x] Code blocks have copy functionality
- [x] Inline code shows copy on hover
- [x] Scroll margin works for anchor links
- [x] Backdrop blur renders correctly
- [x] Pointer events work for overlays
- [x] All Tailwind classes are recognized

## Notes

- Tailwind CSS v4 is being used (`@tailwindcss/postcss@4.1.17`)
- All custom utilities are in `@layer utilities` for proper cascade
- Inline styles are used as fallbacks where needed
- CSS warnings about `@tailwind` directives are normal and can be ignored

