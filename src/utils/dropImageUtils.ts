/**
 * Utility functions for selecting and displaying drop images
 * Handles the selection of primary variant (alpha/beta) for drop previews
 */

export interface Design {
  id: string;
  name: string;
  variant_type: 'alpha' | 'beta';
  image_data_url: string;
}

/**
 * Get the primary/preview image for a drop
 * Priority:
 * 1. If primaryVariantType is specified, use that variant
 * 2. Prefer alpha variant if available
 * 3. Fall back to first available design
 */
export function getPrimaryDropImage(
  designs: Design[] | undefined,
  primaryVariantType?: 'alpha' | 'beta'
): string | null {
  if (!designs || designs.length === 0) {
    return null;
  }

  // If primary variant type is specified, use that
  if (primaryVariantType) {
    const variantDesign = designs.find(d => d.variant_type === primaryVariantType);
    if (variantDesign) {
      return variantDesign.image_data_url;
    }
  }

  // Prefer alpha variant
  const alphaDesign = designs.find(d => d.variant_type === 'alpha');
  if (alphaDesign) {
    return alphaDesign.image_data_url;
  }

  // Fall back to first available design
  return designs[0]?.image_data_url || null;
}

/**
 * Get all designs sorted with primary variant first
 */
export function getSortedDropDesigns(
  designs: Design[] | undefined,
  primaryVariantType?: 'alpha' | 'beta'
): Design[] {
  if (!designs || designs.length === 0) {
    return [];
  }

  const sorted = [...designs];

  // Sort: primary variant first, then alpha, then beta
  sorted.sort((a, b) => {
    // Primary variant comes first
    if (primaryVariantType) {
      if (a.variant_type === primaryVariantType) return -1;
      if (b.variant_type === primaryVariantType) return 1;
    }

    // Then alpha
    if (a.variant_type === 'alpha') return -1;
    if (b.variant_type === 'alpha') return 1;

    // Then beta
    if (a.variant_type === 'beta') return -1;
    if (b.variant_type === 'beta') return 1;

    return 0;
  });

  return sorted;
}

