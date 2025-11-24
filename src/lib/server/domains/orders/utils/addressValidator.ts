/**
 * Address Validator
 * Basic address validation (can be extended with external APIs)
 */

export interface AddressValidationResult {
  isValid: boolean;
  errors: string[];
  suggestions?: string[];
  normalized?: {
    addressLine1?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
}

export interface AddressInput {
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

/**
 * Validate address format
 * Basic validation - can be extended with external APIs like Google Maps, SmartyStreets, etc.
 */
export function validateAddress(address: AddressInput): AddressValidationResult {
  const errors: string[] = [];

  // Validate address line 1
  if (!address.addressLine1 || address.addressLine1.trim().length < 5) {
    errors.push('Address line 1 must be at least 5 characters');
  }

  // Validate city
  if (!address.city || address.city.trim().length < 2) {
    errors.push('City must be at least 2 characters');
  }

  // Validate state
  if (!address.state || address.state.trim().length < 2) {
    errors.push('State must be at least 2 characters');
  }

  // Validate postal code
  if (!address.postalCode) {
    errors.push('Postal code is required');
  } else {
    // Basic postal code validation
    const postalCodeRegex = /^[A-Z0-9\s-]{3,10}$/i;
    if (!postalCodeRegex.test(address.postalCode)) {
      errors.push('Postal code format is invalid');
    }
  }

  // Validate country
  if (!address.country || address.country.trim().length < 2) {
    errors.push('Country must be at least 2 characters');
  }

  // US-specific validation
  if (address.country.toUpperCase() === 'US' || address.country.toUpperCase() === 'USA') {
    // US state codes validation
    const usStates = [
      'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
      'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
      'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
      'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
      'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
    ];
    
    if (address.state.length === 2 && !usStates.includes(address.state.toUpperCase())) {
      errors.push('Invalid US state code');
    }

    // US ZIP code validation (5 digits or 5+4 format)
    const usZipRegex = /^\d{5}(-\d{4})?$/;
    if (!usZipRegex.test(address.postalCode)) {
      errors.push('US ZIP code must be in format 12345 or 12345-6789');
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    normalized: errors.length === 0 ? {
      addressLine1: address.addressLine1.trim(),
      city: address.city.trim(),
      state: address.state.trim().toUpperCase(),
      postalCode: address.postalCode.trim().toUpperCase(),
      country: address.country.trim().toUpperCase(),
    } : undefined,
  };
}

/**
 * Normalize address (capitalize, trim, etc.)
 */
export function normalizeAddress(address: AddressInput): AddressInput {
  return {
    addressLine1: address.addressLine1.trim(),
    addressLine2: address.addressLine2?.trim(),
    city: address.city.trim(),
    state: address.state.trim().toUpperCase(),
    postalCode: address.postalCode.trim().toUpperCase(),
    country: address.country.trim().toUpperCase(),
  };
}

