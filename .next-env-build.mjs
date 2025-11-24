/**
 * Modern Build Environment Configuration
 * Industry-standard build optimizations for Next.js 15+
 */

// Modern: Set optimal Node.js memory for large builds
// Increase if builds still timeout (values: 2048, 4096, 8192)
process.env.NODE_OPTIONS = process.env.NODE_OPTIONS || '--max-old-space-size=4096';

// Modern: Enable parallel processing
process.env.NEXT_TELEMETRY_DISABLED = '1'; // Disable telemetry for faster builds

// Modern: Optimize garbage collection for builds
if (process.env.NODE_ENV === 'production') {
  process.env.NODE_OPTIONS = `${process.env.NODE_OPTIONS} --expose-gc`;
}

// Modern: Enable experimental features for better performance
if (!process.env.SKIP_BUILD_OPTIMIZATIONS) {
  // Enable Turbopack optimizations
  process.env.TURBOPACK = '1';
}

export default {};

