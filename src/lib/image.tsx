/**
 * Next.js Image Component Wrapper
 * Provides optimized image loading with fallback support
 */

'use client';

import Image from 'next/image';
import { useState, type ImgHTMLAttributes } from 'react';

interface OptimizedImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  fill?: boolean;
  priority?: boolean;
  quality?: number;
  placeholder?: 'blur' | 'empty';
  blurDataURL?: string;
  fallback?: React.ReactNode;
  className?: string;
}

/**
 * Optimized Image component using Next.js Image
 * Automatically handles optimization, lazy loading, and error states
 */
export function OptimizedImage({
  src,
  alt,
  width,
  height,
  fill = false,
  priority = false,
  quality = 85,
  placeholder = 'empty',
  blurDataURL,
  fallback,
  className,
  onError,
  ...props
}: OptimizedImageProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    setHasError(true);
    setIsLoading(false);
    onError?.(e);
  };

  const handleLoad = () => {
    setIsLoading(false);
  };

  // Show fallback on error
  if (hasError && fallback) {
    return <>{fallback}</>;
  }

  // For external images or when we need to use regular img tag
  // Check if src is a data URL or external URL that might not work with Next.js Image
  const isDataUrl = src.startsWith('data:');
  const isExternalUrl = src.startsWith('http://') || src.startsWith('https://');

  // Use regular img for data URLs or if we need special handling
  if (isDataUrl || (isExternalUrl && !src.match(/\.(jpg|jpeg|png|webp|gif|svg)$/i))) {
    return (
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={className}
        onError={handleError}
        onLoad={handleLoad}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        {...props}
      />
    );
  }

  // Use Next.js Image for optimized loading
  try {
    if (fill) {
      return (
        <div className={`relative ${className || ''}`} style={{ width: '100%', height: '100%' }}>
          <Image
            src={src}
            alt={alt}
            fill
            priority={priority}
            quality={quality}
            placeholder={placeholder}
            blurDataURL={blurDataURL}
            onError={handleError}
            onLoad={handleLoad}
            className={`object-cover ${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
            {...(props as any)}
          />
          {isLoading && (
            <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 animate-pulse" />
          )}
        </div>
      );
    }

    return (
      <div className={`relative ${className || ''}`}>
        <Image
          src={src}
          alt={alt}
          width={width || 800}
          height={height || 600}
          priority={priority}
          quality={quality}
          placeholder={placeholder}
          blurDataURL={blurDataURL}
          onError={handleError}
          onLoad={handleLoad}
          className={`${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
          {...(props as any)}
        />
        {isLoading && (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800 animate-pulse" />
        )}
      </div>
    );
  } catch (error) {
    // Fallback to regular img if Next.js Image fails
    console.warn('Failed to use Next.js Image, falling back to regular img:', error);
    return (
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={className}
        onError={handleError}
        onLoad={handleLoad}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        {...props}
      />
    );
  }
}

