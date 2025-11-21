# Tailwind CSS Conversion Guide

This document maps custom CSS classes to Tailwind CSS utility classes.

## Conversion Strategy

1. **Keep in CSS:**
   - CSS variables (`:root` custom properties)
   - All `@keyframes` animations (238+ animations)
   - Complex pseudo-elements with `content` property
   - Complex multi-layer gradients that can't be expressed in Tailwind

2. **Convert to Tailwind:**
   - Layout classes (flex, grid, positioning)
   - Spacing (padding, margin)
   - Typography (font-size, font-weight, line-height)
   - Colors (using CSS variables via Tailwind config)
   - Simple hover/focus states
   - Responsive breakpoints

## Class Conversion Mappings

### Layout & Spacing

| CSS Class | Tailwind Equivalent |
|-----------|---------------------|
| `.hero` | `flex flex-col gap-12 relative mt-15 mb-20 min-h-[90vh] items-center justify-center` |
| `.hero-grid` | `grid grid-cols-[minmax(400px,1.1fr)_minmax(380px,0.9fr)] gap-15 items-center` |
| `.hero-copy` | `z-10` (animation stays in CSS) |
| `.section` | `mt-30` |
| `.page` | `min-h-screen` |

### Buttons

| CSS Class | Tailwind Equivalent |
|-----------|---------------------|
| `button` | `border-none cursor-pointer font-semibold tracking-[0.01em] rounded-xl px-6 py-3 text-[15px] transition-all duration-400 relative overflow-hidden inline-flex items-center gap-2` |
| `.btn-primary` | `bg-gradient-primary text-[#081420] shadow-[0_8px_32px_rgba(90,209,245,0.3)] relative overflow-hidden` |
| `.btn-secondary` | `bg-gradient-to-br from-white/[0.08] via-white/[0.06] to-white/[0.04] border border-border text-text relative overflow-hidden` |
| `.btn-nav` | `px-[22px] py-[10px] text-sm font-semibold` |
| `.btn-hero-primary` | `bg-gradient-primary text-[#081420] px-8 py-4 text-base font-bold` |
| `.btn-hero-secondary` | `bg-white/[0.08] border border-border text-text px-8 py-4 text-base` |

### Typography

| CSS Class | Tailwind Equivalent |
|-----------|---------------------|
| `.hero-title` | `text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6` |
| `.hero-subtitle` | `text-xl md:text-2xl text-muted mb-8` |
| `.section-title` | `text-4xl md:text-5xl font-bold mb-4` |
| `.section-description` | `text-lg text-muted max-w-2xl mx-auto` |

### Cards & Components

| CSS Class | Tailwind Equivalent |
|-----------|---------------------|
| `.feature-card` | `relative p-8 rounded-2xl bg-surface border border-border backdrop-blur-sm transition-all duration-500` |
| `.gallery-item` | `relative rounded-xl overflow-hidden bg-surface border border-border transition-all duration-300` |
| `.testimonial-card` | `p-8 rounded-2xl bg-surface border border-border backdrop-blur-sm` |
| `.pricing-card` | `relative p-8 rounded-2xl bg-surface border border-border` |
| `.card-3d` | `relative perspective-1000 preserve-3d` |

### Navigation

| CSS Class | Tailwind Equivalent |
|-----------|---------------------|
| `.nav` | `fixed top-0 left-0 right-0 z-50 px-6 py-4 backdrop-blur-md bg-surface/80 border-b border-border` |
| `.nav-scrolled` | `bg-surface-strong shadow-lg` |
| `.nav-links` | `flex items-center gap-8` |
| `.nav-links a` | `text-text hover:text-accent transition-colors duration-300` |

### Forms & Auth

| CSS Class | Tailwind Equivalent |
|-----------|---------------------|
| `.auth-page` | `min-h-screen flex items-center justify-center p-6` |
| `.auth-container` | `w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-12` |
| `.auth-form` | `space-y-6` |
| `.form-group` | `space-y-2` |
| `.form-group label` | `block text-sm font-semibold text-text` |
| `.form-group input` | `w-full px-4 py-3 rounded-xl bg-surface border border-border text-text focus:border-accent focus:ring-2 focus:ring-accent/20` |
| `.form-error` | `text-red-400 text-sm mt-1` |
| `.input-error` | `border-red-500/50` |

### Loading & Progress

| CSS Class | Tailwind Equivalent |
|-----------|---------------------|
| `.loading-screen` | `fixed inset-0 bg-bg z-[10000] flex items-center justify-center` |
| `.loading-content` | `text-center flex flex-col items-center gap-7 relative z-10` |
| `.loading-bar` | `w-60 h-1.5 bg-white/10 rounded overflow-hidden relative` |
| `.loading-progress` | `h-full bg-gradient-to-r from-accent via-accent-3 to-accent rounded` |
| `.scroll-progress-container` | `fixed top-0 left-0 w-full h-0.5 bg-white/5 z-[9999] pointer-events-none` |
| `.scroll-progress-bar` | `h-full bg-gradient-to-r from-accent via-accent-3 to-accent-2` |

### Utilities

| CSS Class | Tailwind Equivalent |
|-----------|---------------------|
| `.scroll-reveal` | `opacity-0 translate-y-8 transition-all duration-700` |
| `.scroll-reveal.in-view` | `opacity-100 translate-y-0` |
| `.scroll-reveal-child` | `opacity-0 translate-y-4 transition-all duration-500` |
| `.scroll-reveal-child.in-view` | `opacity-100 translate-y-0` |
| `.back-to-top` | `fixed bottom-8 right-8 w-14 h-14 rounded-full bg-surface border border-border flex items-center justify-center hover:bg-surface-strong transition-all` |

## Component-Specific Conversions

### Hero Section
```tsx
// Before
<div className="hero">
  <div className="hero-grid">
    <div className="hero-copy">
      <h1 className="hero-title">...</h1>
    </div>
  </div>
</div>

// After
<div className="flex flex-col gap-12 relative mt-15 mb-20 min-h-[90vh] items-center justify-center">
  <div className="grid grid-cols-[minmax(400px,1.1fr)_minmax(380px,0.9fr)] gap-15 items-center w-full">
    <div className="z-10">
      <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-tight mb-6">...</h1>
    </div>
  </div>
</div>
```

### Feature Cards
```tsx
// Before
<div className="feature-card">
  <div className="feature-icon">...</div>
  <h3>...</h3>
</div>

// After
<div className="relative p-8 rounded-2xl bg-surface border border-border backdrop-blur-sm transition-all duration-500 hover:border-accent/50 hover:shadow-glow group">
  <div className="mb-4">...</div>
  <h3 className="text-xl font-bold mb-2">...</h3>
</div>
```

### Buttons
```tsx
// Before
<button className="btn-primary">Click me</button>

// After
<button className="bg-gradient-primary text-[#081420] px-8 py-4 rounded-xl font-semibold shadow-[0_8px_32px_rgba(90,209,245,0.3)] relative overflow-hidden hover:shadow-[0_16px_60px_rgba(90,209,245,0.4)] transition-all duration-400">
  Click me
</button>
```

## Notes

1. **Pseudo-elements**: Classes with `::before` and `::after` that have `content` property must stay in CSS. Use Tailwind's `before:` and `after:` utilities only for simple cases.

2. **Animations**: All `@keyframes` animations stay in CSS. Use Tailwind's `animate-*` classes for simple animations, but complex ones need custom CSS.

3. **CSS Variables**: Access via Tailwind config colors (e.g., `bg-bg`, `text-text`, `border-border`).

4. **Complex Gradients**: Multi-layer gradients stay in CSS. Simple gradients can use Tailwind's `bg-gradient-to-*` utilities.

5. **Responsive**: Use Tailwind's responsive prefixes (`sm:`, `md:`, `lg:`, `xl:`) instead of media queries.

## Migration Steps

1. ✅ Extended Tailwind config with custom colors and utilities
2. ⏳ Create minimal CSS file with only keyframes and complex pseudo-elements
3. ⏳ Update components one by one using this guide
4. ⏳ Test each component after conversion
5. ⏳ Remove unused CSS classes

