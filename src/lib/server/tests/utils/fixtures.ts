/**
 * Test fixtures and sample data
 */

import { AuthenticatedUser } from '../../types/auth';

export const testUsers = {
  admin: {
    id: 'admin-123',
    role: 'admin' as const,
    email: 'admin@example.com',
  } as AuthenticatedUser,
  
  creator: {
    id: 'creator-123',
    role: 'creator' as const,
    email: 'creator@example.com',
  } as AuthenticatedUser,
  
  user: {
    id: 'user-123',
    role: 'user' as const,
    email: 'user@example.com',
  } as AuthenticatedUser,
};

export const testDesigns = {
  alpha: {
    id: 'design-alpha-123',
    name: 'Test Alpha Design',
    variantType: 'alpha' as const,
    designSetId: 'set-123',
  },
  
  beta: {
    id: 'design-beta-123',
    name: 'Test Beta Design',
    variantType: 'beta' as const,
    designSetId: 'set-123',
  },
};

export const testListings = {
  active: {
    id: 'listing-123',
    designSetId: 'set-123',
    title: 'Test Listing',
    priceCredits: 100,
    status: 'active' as const,
    sellerId: 'creator-123',
  },
  
  sold: {
    id: 'listing-456',
    designSetId: 'set-456',
    title: 'Sold Listing',
    priceCredits: 200,
    status: 'sold' as const,
    sellerId: 'creator-123',
  },
};

