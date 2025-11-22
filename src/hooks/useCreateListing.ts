/**
 * Legacy hook - re-exports from useCreateCardListing for backward compatibility
 * @deprecated Use useCreateCardListing instead
 */

export {
  useCreateCardListing as useCreateListing,
  type CreateCardListingForm as CreateListingForm,
  type UseCreateCardListingReturn as UseCreateListingReturn,
} from './useCreateCardListing';
