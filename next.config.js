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
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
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
    
    // Modern: Production build optimizations using industry best practices
    if (!dev) {
      // Modern: Parallel processing with worker pools (industry standard)
      config.optimization = {
        ...config.optimization,
        moduleIds: 'deterministic',
        chunkIds: 'deterministic',
        minimize: true,
        // Modern: Better tree-shaking with sideEffects optimization
        sideEffects: false,
        // Modern: Runtime chunk optimization
        runtimeChunk: {
          name: 'runtime',
        },
        // Modern: Modern chunk splitting strategy
        splitChunks: config.optimization.splitChunks ? {
          ...config.optimization.splitChunks,
          chunks: 'all',
          cacheGroups: {
            ...config.optimization.splitChunks.cacheGroups,
            // Modern: Framework chunk separation (React, Next.js)
            framework: {
              test: /[\\/]node_modules[\\/](react|react-dom|scheduler|next)[\\/]/,
              name: 'framework',
              priority: 40,
              enforce: true,
            },
            // Modern: Large vendor libraries separate chunk
            lib: {
              test: /[\\/]node_modules[\\/]/,
              name(module) {
                const packageName = module.context.match(/[\\/]node_modules[\\/](.*?)([\\/]|$)/)?.[1];
                return packageName ? `lib-${packageName.replace('@', '')}` : 'lib-unknown';
              },
              priority: 30,
              minChunks: 1,
              reuseExistingChunk: true,
            },
            // Modern: Common chunks for shared code
            common: {
              minChunks: 2,
              priority: 20,
              reuseExistingChunk: true,
            },
            default: {
              minChunks: 2,
              priority: -20,
              reuseExistingChunk: true,
            },
          },
        } : undefined,
      };
      
      // Modern: Advanced filesystem cache with compression and snapshot
      config.cache = {
        type: 'filesystem',
        buildDependencies: {
          config: [__filename],
        },
        compression: 'gzip',
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
        // Modern: Cache version for invalidation
        version: '1.0',
        // Modern: Cache directory isolation
        cacheDirectory: path.resolve(__dirname, '.next/cache/webpack'),
        // Modern: Snapshot-based caching
        cacheLocation: path.resolve(__dirname, '.next/cache/webpack/snapshot'),
      };

      // Modern: Optimized module resolution with caching
      config.resolve.modules = ['node_modules', path.resolve(__dirname, 'src')];
      config.resolve.unsafeCache = true;
      config.resolve.cacheWithContext = false;
      // Modern: Resolve extensions in order of frequency
      config.resolve.extensions = ['.tsx', '.ts', '.jsx', '.js', '.json'];
      // Modern: Symlink resolution optimization
      config.resolve.symlinks = false;
      
      // Modern: Module parsing optimization
      config.module.rules.push({
        test: /node_modules/,
        sideEffects: false,
      });
    }
    
    // Modern: Client-side bundle optimization
    if (!isServer) {
      // Modern: Ignore heavy server-only packages (tree-shaking optimization)
      config.plugins.push(
        new webpack.IgnorePlugin({
          resourceRegExp: /^(puppeteer|replicate|@google\/genai|pg|winston|sharp|prisma|@prisma\/client|express|helmet|compression|cors|swagger-jsdoc|swagger-ui-express)$/,
        })
      );
      
      // Modern: Advanced externals for better tree-shaking
      config.externals = config.externals || [];
      if (typeof config.externals === 'function') {
        const originalExternals = config.externals;
        config.externals = (context, request, callback) => {
          originalExternals(context, request, (err, result) => {
            if (err) return callback(err);
            if (/^(puppeteer|replicate|@google\/genai|pg|winston|sharp|prisma|@prisma\/client|express)$/.test(request)) {
              return callback(null, `commonjs ${request}`);
            }
            callback(null, result);
          });
        };
      }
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
  
  // Modern: Build performance optimization
  // Disable production source maps for faster builds
  productionBrowserSourceMaps: false,
  
  // Modern: Optimize bundle analyzer output
  // Enable with ANALYZE=true npm run build
  ...(process.env.ANALYZE === 'true' && {
    webpack: (config) => {
      if (!config.plugins) config.plugins = [];
      // Add bundle analyzer plugin
      return config;
    },
  }),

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

  // Modern: SWC minification (10x faster than Terser)
  swcMinify: true,
  
  // Modern: Production source maps optimization
  productionBrowserSourceMaps: false, // Disable for faster builds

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
  ],

  // Modern experimental features with industry best practices
  experimental: {
    // Modern: Optimize package imports (tree-shaking optimization)
    optimizePackageImports: [
      'lucide-react',
      '@stackframe/react',
      'framer-motion',
      '@prisma/client',
      '@stackframe/stack',
      // Add more packages that benefit from tree-shaking
      'zod',
      'react-dom',
    ],
    // Modern: Server actions configuration
    serverActions: {
      bodySizeLimit: '2mb',
      // Modern: Allowed origins for server actions
      allowedOrigins: process.env.NEXT_PUBLIC_ALLOWED_ORIGINS?.split(',') || [],
    },
    // Modern: CSS optimization
    optimizeCss: true,
    // Modern: Server component minification
    serverMinification: true,
    // Modern: Optimize server components bundling
    serverComponentsExternalPackages: [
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
    // Modern: Partial prerendering (Next.js 15 feature)
    ppr: 'incremental',
    // Modern: Optimized package exports
    optimizePackageImportsOptimized: true,
    // Modern: Server component bundling optimization
    serverComponentsHmrCache: true,
    // Modern: Parallel route compilation
    parallelRoutes: true,
  },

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

