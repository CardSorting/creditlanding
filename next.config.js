import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** @type {import('next').NextConfig} */
/**
 * Next.js Configuration for GALX Application
 * 
 * Environment Variables:
 * - NEXT_PUBLIC_* variables are automatically exposed to the browser
 * - Server-only variables (no prefix) are never exposed to the client
 * 
 * See .env.example for complete list of environment variables
 */
const nextConfig = {
  reactStrictMode: true,
  
  // ESLint configuration
  eslint: {
    // Don't fail build on ESLint warnings/errors during build
    ignoreDuringBuilds: true,
  },

  // Image optimization - optimized for performance
  images: {
    // Remote patterns for external images
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
      },
    ],
    // Image optimization settings
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60, // Cache optimized images for 60 seconds
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },

  // Webpack configuration for better compatibility
  webpack: (config, { isServer }) => {
    // Handle node modules that might not be compatible
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }
    
    // Resolve @server alias to lib/server directory
    config.resolve.alias = {
      ...config.resolve.alias,
      '@server': path.resolve(__dirname, './src/lib/server'),
    };
    
    return config;
  },

  // Output configuration
  output: 'standalone',

  // Compiler options
  compiler: {
    // Remove console logs in production
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },

  // Headers for security and performance
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ];
  },

  // Server components external packages (for server-only packages)
  serverExternalPackages: ['replicate', 'pg', 'winston'],

  // Experimental features
  experimental: {
    optimizePackageImports: ['lucide-react', '@stackframe/react'],
    // Enable server actions if needed
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },

  // Turbopack configuration (Next.js 16+ uses Turbopack by default)
  turbopack: {},

  // Performance optimizations
  poweredByHeader: false, // Remove X-Powered-By header
  compress: true, // Enable gzip compression
};

export default nextConfig;

