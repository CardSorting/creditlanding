/**
 * Centralized Routes Configuration
 *
 * This file defines all page routes in the application, including:
 * - Route paths
 * - Component imports
 * - Metadata configuration
 * - Route segment configs (dynamic, revalidate, etc.)
 * - Protection requirements (auth, roles)
 *
 * This centralizes route management and makes it easy to:
 * - See all routes in one place
 * - Maintain consistency
 * - Add new routes
 * - Update route configurations
 */

import type { RouteDefinition } from '@/lib/routing/route-types';
import { pageMetadata } from '@/lib/metadata';

// Re-export types for backward compatibility
export type { RouteDefinition, RouteProtection, RouteConfig } from '@/lib/routing/route-types';

/**
 * Centralized route definitions
 * Organized by feature/domain for better maintainability
 */
export const routes: RouteDefinition[] = [
  // ============================================================================
  // PUBLIC ROUTES
  // ============================================================================

  {
    path: '/',
    component: 'AvatarForgeLanding',
    metadata: pageMetadata.home,
    config: {
      dynamic: 'auto',
      revalidate: 3600,
      fetchCache: 'default-cache',
    },
  },

  {
    path: '/home',
    component: 'LandingPageMinimal',
    metadata: pageMetadata.home,
  },

  {
    path: '/cardluxe',
    component: 'LandingPageMinimal',
    metadata: pageMetadata.home,
  },

  // ============================================================================
  // AUTH ROUTES
  // ============================================================================

  {
    path: '/sign-in',
    component: 'SignInPage',
    metadata: pageMetadata.signIn,
  },

  {
    path: '/sign-up',
    component: 'SignUpPage',
    metadata: pageMetadata.signUp,
  },

  // ============================================================================
  // PUBLIC LEGAL/SUPPORT ROUTES
  // ============================================================================

  {
    path: '/privacy',
    component: 'Privacy',
    metadata: pageMetadata.privacy,
    config: {
      dynamic: 'force-static',
      revalidate: false,
    },
  },

  {
    path: '/terms',
    component: 'Terms',
    metadata: pageMetadata.terms,
    config: {
      dynamic: 'force-static',
      revalidate: false,
    },
  },

  {
    path: '/support',
    component: 'Support',
    metadata: pageMetadata.support,
    config: {
      dynamic: 'auto',
      revalidate: 3600,
    },
  },

  {
    path: '/support/article/[id]',
    component: 'ArticleDetail',
    metadata: {
      title: 'Support Article | GALX',
      description: 'Read support articles and get help.',
    },
    config: {
      dynamic: 'auto',
      revalidate: 3600,
      dynamicParams: true,
    },
    client: true,
  },

  // ============================================================================
  // MARKETPLACE ROUTES
  // ============================================================================

  {
    path: '/marketplace',
    component: 'Marketplace',
    metadata: pageMetadata.marketplace,
    config: {
      dynamic: 'force-dynamic',
      revalidate: 300,
      fetchCache: 'default-no-store',
    },
    protection: {
      requireAuth: true,
    },
  },

  {
    path: '/avatarmarketplace',
    component: 'AvatarMarketplace',
    metadata: pageMetadata.avatarMarketplace,
    config: {
      dynamic: 'force-dynamic',
      revalidate: 300,
      fetchCache: 'default-cache',
    },
    protection: {
      requireAuth: true,
    },
  },

  {
    path: '/drops/marketplace',
    component: 'SecondaryMarketplace',
    metadata: pageMetadata.dropsMarketplace,
    config: {
      dynamic: 'force-dynamic',
      revalidate: 60,
      fetchCache: 'default-cache',
    },
    protection: {
      requireAuth: true,
    },
  },

  // ============================================================================
  // DESIGNER/CREATOR ROUTES
  // ============================================================================

  {
    path: '/designer',
    component: 'CardDesigner',
    metadata: pageMetadata.designer,
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      fetchCache: 'default-no-store',
    },
    protection: {
      requireAuth: true,
    },
  },

  {
    path: '/avatarforge/create',
    component: 'AvatarForge',
    metadata: pageMetadata.avatarForge,
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      fetchCache: 'default-no-store',
    },
    protection: {
      requireAuth: true,
    },
  },

  {
    path: '/gallery',
    component: 'PersonalGallery',
    metadata: pageMetadata.gallery,
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      fetchCache: 'default-no-store',
    },
    protection: {
      requireAuth: true,
    },
  },

  {
    path: '/gallery/avatar/[id]',
    component: 'AvatarDetail',
    metadata: {
      title: 'Avatar Detail | GALX',
      description: 'View avatar details.',
    },
    config: {
      dynamic: 'force-dynamic',
      revalidate: 60,
      dynamicParams: true,
    },
    protection: {
      requireAuth: true,
    },
    client: true,
  },

  // ============================================================================
  // DROPS ROUTES
  // ============================================================================

  {
    path: '/drops',
    component: 'Drops',
    metadata: {
      ...pageMetadata.drops,
      keywords: ['NFT drops', 'limited edition', 'collections'],
    },
    config: {
      dynamic: 'force-dynamic',
      revalidate: 300,
      fetchCache: 'default-cache',
    },
    protection: {
      requireAuth: true,
    },
  },

  {
    path: '/drops/create',
    component: 'DropsCreate',
    metadata: pageMetadata.dropsCreate,
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      fetchCache: 'default-no-store',
    },
    protection: {
      requireAuth: true,
    },
  },

  {
    path: '/drops/collection',
    component: 'DropCollection',
    metadata: pageMetadata.drops,
    config: {
      dynamic: 'force-dynamic',
      revalidate: 300,
      fetchCache: 'default-cache',
    },
    protection: {
      requireAuth: true,
    },
  },

  {
    path: '/drops/collection/[tokenId]',
    component: 'TokenDetail',
    metadata: {
      title: 'Token Detail | GALX',
      description: 'View token details.',
    },
    config: {
      dynamic: 'force-dynamic',
      revalidate: 60,
      dynamicParams: true,
    },
    protection: {
      requireAuth: true,
    },
    client: true,
  },

  {
    path: '/drops/seller/[sellerId]',
    component: 'SellerDrops',
    metadata: {
      title: 'Seller Drops | GALX',
      description: 'View seller drops.',
    },
    config: {
      dynamic: 'force-dynamic',
      revalidate: 300,
      dynamicParams: true,
    },
    client: true,
  },

  // ============================================================================
  // SELLER ROUTES
  // ============================================================================

  {
    path: '/seller',
    component: 'SellerDashboard',
    metadata: pageMetadata.seller,
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      fetchCache: 'default-no-store',
    },
    protection: {
      requireAuth: true,
    },
  },

  // ============================================================================
  // CART & CHECKOUT ROUTES
  // ============================================================================

  {
    path: '/cart',
    component: 'Cart',
    metadata: {
      title: 'Shopping Cart | GALX',
      description: 'Review your cart items before checkout.',
      robots: {
        index: false,
        follow: false,
      },
    },
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      fetchCache: 'default-no-store',
    },
    protection: {
      requireAuth: true,
    },
  },

  {
    path: '/checkout',
    component: 'Checkout',
    metadata: {
      ...pageMetadata.checkout,
      robots: {
        index: false,
        follow: false,
      },
    },
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      fetchCache: 'default-no-store',
    },
    protection: {
      requireAuth: true,
    },
  },

  // ============================================================================
  // CREDITS ROUTES
  // ============================================================================

  {
    path: '/credits',
    component: 'Credits',
    metadata: {
      ...pageMetadata.credits,
      robots: {
        index: false,
        follow: false,
      },
    },
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      fetchCache: 'default-no-store',
    },
    protection: {
      requireAuth: true,
    },
  },

  // ============================================================================
  // ORDERS ROUTES
  // ============================================================================

  {
    path: '/orders',
    component: 'OrderHistory',
    metadata: {
      ...pageMetadata.orders,
      robots: {
        index: false,
        follow: false,
      },
    },
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      fetchCache: 'default-no-store',
    },
    protection: {
      requireAuth: true,
    },
  },

  {
    path: '/orders/[orderId]/tracking',
    component: 'OrderTracking',
    metadata: {
      title: 'Order Tracking | GALX',
      description: 'Track your order status.',
    },
    config: {
      dynamic: 'force-dynamic',
      revalidate: 30,
      dynamicParams: true,
    },
    protection: {
      requireAuth: true,
    },
    client: true,
  },

  {
    path: '/orders/[orderId]/confirmation',
    component: 'OrderConfirmation',
    metadata: {
      title: 'Order Confirmation | GALX',
      description: 'Order confirmation details.',
    },
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      dynamicParams: true,
    },
    protection: {
      requireAuth: true,
    },
    client: true,
  },

  {
    path: '/order/[setId]',
    component: 'OrderDecal',
    metadata: {
      title: 'Order Decal | GALX',
      description: 'Order decal details.',
    },
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      dynamicParams: true,
    },
    protection: {
      requireAuth: true,
    },
    client: true,
  },

  // ============================================================================
  // ADMIN ROUTES
  // ============================================================================

  {
    path: '/admin',
    component: 'AdminDashboard',
    metadata: pageMetadata.admin,
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      fetchCache: 'default-no-store',
    },
    protection: {
      requireAuth: true,
      requireRole: 'admin',
    },
  },

  {
    path: '/admin/orders',
    component: 'AdminOrders',
    metadata: {
      title: 'Admin Orders | GALX',
      description: 'Manage orders.',
      robots: {
        index: false,
        follow: false,
      },
    },
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      fetchCache: 'default-no-store',
    },
    protection: {
      requireAuth: true,
      requireRole: 'admin',
    },
  },

  {
    path: '/admin/orders/[orderId]',
    component: 'AdminOrderDetail',
    metadata: {
      title: 'Order Detail | GALX',
      description: 'View order details.',
      robots: {
        index: false,
        follow: false,
      },
    },
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      dynamicParams: true,
    },
    protection: {
      requireAuth: true,
      requireRole: 'admin',
    },
    client: true,
  },

  {
    path: '/admin/users',
    component: 'AdminUsers',
    metadata: {
      title: 'Admin Users | GALX',
      description: 'Manage users.',
      robots: {
        index: false,
        follow: false,
      },
    },
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      fetchCache: 'default-no-store',
    },
    protection: {
      requireAuth: true,
      requireRole: 'admin',
    },
  },

  {
    path: '/admin/settings',
    component: 'AdminSettings',
    metadata: {
      title: 'Admin Settings | GALX',
      description: 'Admin settings.',
      robots: {
        index: false,
        follow: false,
      },
    },
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      fetchCache: 'default-no-store',
    },
    protection: {
      requireAuth: true,
      requireRole: 'admin',
    },
  },

  {
    path: '/admin/analytics',
    component: 'AdminAnalytics',
    metadata: {
      title: 'Admin Analytics | GALX',
      description: 'View analytics.',
      robots: {
        index: false,
        follow: false,
      },
    },
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      fetchCache: 'default-no-store',
    },
    protection: {
      requireAuth: true,
      requireRole: 'admin',
    },
  },

  {
    path: '/admin/reports',
    component: 'AdminReports',
    metadata: {
      title: 'Admin Reports | GALX',
      description: 'View reports.',
      robots: {
        index: false,
        follow: false,
      },
    },
    config: {
      dynamic: 'force-dynamic',
      revalidate: 0,
      fetchCache: 'default-no-store',
    },
    protection: {
      requireAuth: true,
      requireRole: 'admin',
    },
  },
];

/**
 * Get route definition by path
 */
export function getRouteByPath(path: string): RouteDefinition | undefined {
  return routes.find((route) => route.path === path);
}

/**
 * Get all routes (useful for sitemap generation, etc.)
 */
export function getAllRoutes(): RouteDefinition[] {
  return routes;
}

/**
 * Get public routes (for middleware, etc.)
 */
export function getPublicRoutes(): RouteDefinition[] {
  return routes.filter((route) => !route.protection?.requireAuth);
}

/**
 * Get protected routes
 */
export function getProtectedRoutes(): RouteDefinition[] {
  return routes.filter((route) => route.protection?.requireAuth);
}

/**
 * Get admin routes
 */
export function getAdminRoutes(): RouteDefinition[] {
  return routes.filter((route) => route.protection?.requireRole === 'admin');
}
