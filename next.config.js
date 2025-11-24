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

  // Webpack configuration for better compatibility and build speed
  webpack: (config, { isServer, dev, webpack }) => {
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
    
    // Optimize build speed
    if (!dev) {
      // Parallel processing for faster builds
      config.optimization = {
        ...config.optimization,
        moduleIds: 'deterministic',
        // Reduce chunk analysis overhead
        chunkIds: 'deterministic',
        // Minimize module parsing
        minimize: true,
      };
      
      // Cache resolution for faster rebuilds
      config.cache = {
        type: 'filesystem',
        buildDependencies: {
          config: [__filename],
        },
        // Improve cache performance
        compression: 'gzip',
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
      };

      // Optimize module resolution for faster lookups
      config.resolve.modules = ['node_modules', path.resolve(__dirname, 'src')];
      
      // Reduce module resolution attempts
      config.resolve.unsafeCache = true;
      
      // Cache module resolution results
      config.resolve.cacheWithContext = false;
      
      // Exclude more packages from processing
      config.resolve.alias = {
        ...config.resolve.alias,
        // Exclude heavy packages from client bundle
        '@prisma/client': isServer ? '@prisma/client' : false,
      };
      
      // Skip processing of large node_modules
      config.module.rules.push({
        test: /node_modules/,
        sideEffects: false,
      });

      // Optimize chunk splitting
      if (config.optimization.splitChunks) {
        config.optimization.splitChunks = {
          ...config.optimization.splitChunks,
          cacheGroups: {
            ...config.optimization.splitChunks.cacheGroups,
            default: {
              minChunks: 2,
              priority: -20,
              reuseExistingChunk: true,
            },
            vendor: {
              test: /[\\/]node_modules[\\/]/,
              name: 'vendors',
              priority: -10,
              chunks: 'all',
            },
          },
        };
      }
    }
    
    // Ignore heavy server-only dependencies on client side
    if (!isServer) {
      config.plugins.push(
        new webpack.IgnorePlugin({
          resourceRegExp: /^(puppeteer|replicate|@google\/genai|pg|winston|sharp|prisma|@prisma\/client|express|helmet|compression|cors|swagger-jsdoc|swagger-ui-express)$/,
        })
      );
      
      // Additional externals for client bundle
      config.externals = config.externals || [];
      if (typeof config.externals === 'function') {
        const originalExternals = config.externals;
        config.externals = (context, request, callback) => {
          // Check if original externals function wants to externalize it
          originalExternals(context, request, (err, result) => {
            if (err) return callback(err);
            // Also externalize server-only packages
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

  // Output configuration
  output: 'standalone',

  // Optimize static generation for faster builds
  // Skip static generation during CI/CD builds to prevent timeouts
  generateBuildId: async () => {
    // Use timestamp for build ID (faster than generating from git)
    return process.env.BUILD_ID || `build-${Date.now()}`;
  },

  // Compiler options
  compiler: {
    // Remove console logs in production
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
    // SWC minification - faster than Terser
    // Already enabled by default in Next.js 15
  },

  // SWC minification configuration (faster than webpack's Terser)
  swcMinify: true,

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

  // Experimental features
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      '@stackframe/react',
      'framer-motion',
      '@prisma/client',
      '@stackframe/stack',
    ],
    // Enable server actions if needed
    serverActions: {
      bodySizeLimit: '2mb',
    },
    // Optimize CSS imports for faster builds
    optimizeCss: true,
    // Improve build performance
    serverMinification: true,
    // Optimize server components bundling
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
    // Parallel build compilation (if available)
    // cpus: Math.max(1, require('os').cpus().length - 1),
  },

  // Turbopack configuration - enable for faster builds
  // Note: Use --turbo flag in build command for full Turbopack support
  // turbopack: {}, // Keep empty for now, enabled via CLI flag

  // Performance optimizations
  poweredByHeader: false, // Remove X-Powered-By header
  compress: true, // Enable gzip compression
};

export default nextConfig;

