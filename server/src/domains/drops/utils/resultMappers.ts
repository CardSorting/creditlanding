/**
 * Result Mappers
 * Utilities for mapping database results to service types
 */

import { parseJsonData } from './database';
import { DropOwnershipWithListing, SecondaryListing } from '../types';

/**
 * Map ownership token result with listing and designs
 */
export function mapOwnershipTokenWithDetails(row: any): DropOwnershipWithListing {
  const parsedListing = parseJsonData(row.listing) || {};
  const parsedDesigns = parseJsonData<Array<any>>(row.designs) || [];
  
  return {
    id: row.id,
    listingId: row.listingId,
    designSetId: row.designSetId,
    ownerId: row.ownerId,
    purchaseId: row.purchaseId,
    tokenNumber: row.tokenNumber,
    acquiredAt: row.acquiredAt,
    purchasePrice: row.purchasePrice,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    listing: {
      ...parsedListing,
      designs: parsedDesigns,
    },
  };
}

/**
 * Map secondary listing result with ownership
 */
export function mapSecondaryListingWithOwnership(row: any): SecondaryListing & { ownership: any } {
  const listing: SecondaryListing = {
    id: row.id,
    ownershipId: row.ownership_id,
    sellerId: row.seller_id,
    priceCredits: row.price_credits,
    status: row.status as 'active' | 'sold' | 'cancelled',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    endedAt: row.ended_at,
    buyerId: row.buyer_id,
    purchaseTransactionId: row.purchase_transaction_id,
  };
  
  const ownership = parseJsonData(row.ownership) || {};
  
  return {
    ...listing,
    ownership,
  };
}

/**
 * Map database row to SecondaryListing
 */
export function mapSecondaryListing(row: any): SecondaryListing {
  return {
    id: row.id,
    ownershipId: row.ownership_id,
    sellerId: row.seller_id,
    priceCredits: row.price_credits,
    status: row.status as 'active' | 'sold' | 'cancelled',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    endedAt: row.ended_at,
    buyerId: row.buyer_id,
    purchaseTransactionId: row.purchase_transaction_id,
  };
}

