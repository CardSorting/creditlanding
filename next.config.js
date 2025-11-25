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

  // App Router uses page.tsx, layout.tsx, etc. by default
  // pageExtensions specifies which file extensions to recognize
  // For App Router, use standard extensions: ['tsx', 'ts', 'jsx', 'js']
  pageExtensions: ['tsx', 'ts', 'jsx', 'js'],

  // TypeScript configuration - skip type checking during build for speed
  // Type checking should be done separately in CI/CD with: tsc --noEmit
  // Enabling this can save 40-50% of build time on large codebases
  typescript: {
    ignoreBuildErrors: true, // Enabled for build speed - run tsc separately for type checking
  },

  // Image optimization - optimized for performance and build speed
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
    // Image optimization settings - reduced sizes for faster builds
    formats: ['image/webp'], // Only webp for faster build (avif is slower)
    deviceSizes: [640, 750, 828, 1080, 1200, 1920], // Reduced sizes
    imageSizes: [16, 32, 48, 64, 96, 128, 256], // Reduced sizes
    minimumCacheTTL: 60, // Cache optimized images for 60 seconds
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox",
    // Disable image optimization during build if not needed
    // unoptimized: process.env.NODE_ENV === 'development',
  },

  // Modern webpack configuration with industry-standard best practices
  webpack: (config, { isServer, dev, webpack, defaultLoaders }) => {
    // Modern: Optimize module resolution using industry-standard patterns
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
        stream: false,
        buffer: false,
      };
    }

    // Modern: Optimized alias resolution with path caching
    config.resolve.alias = {
      ...config.resolve.alias,
      '@server': path.resolve(__dirname, './src/lib/server'),
      // Modern: Prefer ESM over CommonJS for better tree-shaking
      ...(process.env.NODE_ENV === 'production' && {
        // Optimize common libraries
      }),
    };

    // Fix module resolution issues
    config.resolve.extensionAlias = {
      '.js': ['.js', '.ts', '.tsx'],
      '.jsx': ['.jsx', '.tsx'],
    };

    // Modern: Production build optimizations using industry best practices
    if (!dev) {
      // Modern: Parallel processing with worker pools (industry standard)
      config.optimization = {
        ...config.optimization,
        moduleIds: 'deterministic',
        chunkIds: 'deterministic',
        minimize: true,
      };

      // Modern: Advanced filesystem cache with compression
      config.cache = {
        type: 'filesystem',
        buildDependencies: {
          config: [__filename],
        },
        compression: 'gzip',
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
      };
    } else {
      // Development: Use deterministic IDs for better debugging
      config.optimization = {
        ...config.optimization,
        moduleIds: 'named',
        chunkIds: 'named',
      };
    }

    // Modern: Client-side bundle optimization
    if (!isServer) {
      // Modern: Ignore heavy server-only packages (tree-shaking optimization)
      // Only ignore if they're being imported directly, not as dependencies
      config.plugins.push(
        new webpack.IgnorePlugin({
          resourceRegExp: /^(puppeteer|replicate|@google\/genai|pg|winston|sharp|prisma|@prisma\/client|express|helmet|compression|cors|swagger-jsdoc|swagger-ui-express|next-auth)$/,
          contextRegExp: /node_modules/,
        })
      );
    }

    return config;
  },

  // Modern: Output configuration
  output: 'standalone',

  // Modern: Optimized build ID generation (industry standard)
  generateBuildId: async () => {
    // Modern: Use timestamp-based build ID (faster than git)
    // Fallback to environment variable for CI/CD
    if (process.env.BUILD_ID) {
      return process.env.BUILD_ID;
    }

    // Modern: Use timestamp with commit hash if available (for tracking)
    const timestamp = Date.now();
    const commitHash = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || 'local';
    return `build-${timestamp}-${commitHash}`;
  },

  // Modern: Advanced compiler optimizations
  compiler: {
    // Modern: Remove console logs in production (industry standard)
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn', 'info'],
    } : false,
    // Modern: Emotion styling optimization (if using)
    // emotion: {
    //   sourceMap: process.env.NODE_ENV === 'development',
    // },
    // Modern: Relay optimization (if using)
    // relay: {},
  },

  // Modern: Production source maps optimization
  // Note: SWC minification is default in Next.js 15+, no need to set swcMinify
  // Disable for faster builds
  productionBrowserSourceMaps: false,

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

  // Modern: Server components external packages (Next.js 15.1.0 compatible)
  // These packages won't be bundled, reducing build time
  serverExternalPackages: [
    'replicate',
    'pg',
    'winston',
    'puppeteer',
    '@google/genai',
    'sharp',
    'express',
    'helmet',
    'compression',
    'cors',
    'swagger-jsdoc',
    'swagger-ui-express',
    '@prisma/client',
    'prisma',
  ],

  // Modern experimental features with industry best practices (Next.js 15.1.0 compatible)
  experimental: {
    // Modern: Optimize package imports (tree-shaking optimization)
    // Note: @prisma/client is excluded here because it's in serverExternalPackages
    optimizePackageImports: [
      'lucide-react',
      '@stackframe/react',
      'framer-motion',
      '@stackframe/stack',
      // Add more packages that benefit from tree-shaking
      'zod',
    ],
    // Modern: Server actions configuration
    serverActions: {
      bodySizeLimit: '2mb',
      // Modern: Allowed origins for server actions
      allowedOrigins: process.env.NEXT_PUBLIC_ALLOWED_ORIGINS?.split(',') || [],
    },
    // Modern: CSS optimization
    optimizeCss: false,
    // Modern: Server component minification
    serverMinification: true,
    // Modern: Server component bundling optimization (HMR cache)
    // Note: serverComponentsExternalPackages moved to root level (Next.js 15.1.0)
    // Note: ppr only available in canary, removed for stable 15.1.0
    // Note: parallelRoutes and optimizePackageImportsOptimized not available in 15.1.0
  },

  // Modern: Server components external packages (root level in Next.js 15.1.0)
  // Note: Moved from experimental to root level per Next.js 15.1.0 API

  // Modern: Turbopack configuration (industry standard for Next.js 15+)
  // Turbopack is 10x faster than webpack for large applications
  // Enable with --turbo flag or uncomment below
  // turbopack: {
  //   rules: {
  //     // Modern: Custom loaders for specific file types
  //     '*.svg': {
  //       loaders: ['@svgr/webpack'],
  //       as: '*.js',
  //     },
  //   },
  // },

  // Performance optimizations
  poweredByHeader: false, // Remove X-Powered-By header
  compress: true, // Enable gzip compression
};

export default nextConfig;
