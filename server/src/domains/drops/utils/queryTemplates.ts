/**
 * Query Templates
 * Common SQL query patterns reused across services
 * Single source of truth for all query structures
 */

import { LISTING_STATUS, QUERY_FRAGMENTS } from '../constants';

/**
 * Base query for ownership tokens with listing details and designs
 */
export const OWNERSHIP_TOKEN_WITH_DETAILS = `
  SELECT 
    do.id,
    do.listing_id as "listingId",
    do.design_set_id as "designSetId",
    do.owner_id as "ownerId",
    do.purchase_id as "purchaseId",
    do.token_number as "tokenNumber",
    do.acquired_at as "acquiredAt",
    do.purchase_price as "purchasePrice",
    do.created_at as "createdAt",
    do.updated_at as "updatedAt",
    json_build_object(
      'id', ml.id,
      'title', ml.title,
      'description', ml.description,
      'sellerId', ml.seller_id,
      'sellerHandle', ml.seller_handle,
      'priceCredits', ml.price_credits,
      'dropCollectionName', ml.drop_collection_name,
      'dropRarity', ml.drop_rarity,
      'dropTraits', ml.drop_traits,
      'dropStatus', ml.drop_status,
      'createdAt', ml.created_at
    ) as listing,
    COALESCE(
      json_agg(
        DISTINCT jsonb_build_object(
          'id', ud.id,
          'name', ud.name,
          'variant_type', ud.variant_type,
          'image_data_url', ud.image_data_url
        ) ORDER BY ud.created_at
      ) FILTER (WHERE ud.id IS NOT NULL),
      '[]'::json
    ) as designs
  FROM drop_ownership do
  INNER JOIN marketplace_listings ml ON do.listing_id = ml.id
  LEFT JOIN user_designs ud ON ud.design_set_id = do.design_set_id AND ud.deleted_at IS NULL
`;

/**
 * GROUP BY clause for ownership token queries
 */
export const OWNERSHIP_TOKEN_GROUP_BY = `
  GROUP BY do.id, do.listing_id, do.design_set_id, do.owner_id, do.purchase_id, 
           do.token_number, do.acquired_at, do.purchase_price, do.created_at, do.updated_at,
           ml.id, ml.title, ml.description, ml.seller_id, ml.seller_handle, 
           ml.price_credits, ml.drop_collection_name, ml.drop_rarity, ml.drop_traits, 
           ml.drop_status, ml.created_at
`;

/**
 * Base query for secondary listings with ownership details
 */
export const SECONDARY_LISTING_WITH_OWNERSHIP = `
  SELECT 
    dol.id,
    dol.ownership_id,
    dol.seller_id,
    dol.price_credits,
    dol.status,
    dol.created_at,
    dol.updated_at,
    dol.ended_at,
    dol.buyer_id,
    dol.purchase_transaction_id,
    json_build_object(
      'id', do.id,
      'tokenNumber', do.token_number,
      'listingId', do.listing_id,
      'designSetId', do.design_set_id,
      'ownerId', do.owner_id,
      'acquiredAt', do.acquired_at,
      'purchasePrice', do.purchase_price
    ) as ownership
  FROM drop_ownership_listings dol
  INNER JOIN drop_ownership do ON dol.ownership_id = do.id
`;

/**
 * Common WHERE clause for active listings
 */
export const WHERE_ACTIVE_LISTING = `WHERE ${QUERY_FRAGMENTS.WHERE.ACTIVE_LISTING}`;

/**
 * Common WHERE clause for active listings with ownership check
 */
export const WHERE_ACTIVE_LISTING_BY_OWNERSHIP = `WHERE ownership_id = $1 AND ${QUERY_FRAGMENTS.WHERE.ACTIVE_LISTING}`;

/**
 * Common WHERE clause for active listings by ID
 */
export const WHERE_ACTIVE_LISTING_BY_ID = `WHERE id = $1 AND ${QUERY_FRAGMENTS.WHERE.ACTIVE_LISTING}`;

