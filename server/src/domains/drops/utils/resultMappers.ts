/**
 * Result Mappers
 * Utilities for mapping database results to service types
 */

import { parseJsonData } from './database';
import { DropOwnershipWithListing } from '../types';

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

// Secondary marketplace mappers removed - secondary marketplace features have been removed

