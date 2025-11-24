/**
 * Create Card Listing Hook
 * 
 * Simplified React hook using MarketplaceContext.
 * Provides form state management and listing creation.
 * 
 * Industry Best Practices:
 * - Use centralized context for operations
 * - Minimal boilerplate
 * - Clear separation of concerns
 */

import { useState, useMemo, useCallback } from 'react';
import { useMarketplace } from '../contexts/MarketplaceContext';
import type { CreateListingRequest, CardMarketplaceListing } from '../services/marketplace';
import type { DesignSet } from '../services/userDesigns';

// Legacy export for backward compatibility
export type MarketplaceListing = CardMarketplaceListing;

export interface CreateCardListingForm {
  designSetId: string;
  title: string;
  description: string;
  priceCredits: number;
  sellerHandle: string;
  stockLimit: number | null;
  tags: string[];
  // Drop fields
  isDrop?: boolean;
  dropStartTime?: string;
  dropEndTime?: string | null;
  dropTeaser?: string;
  collectionName?: string;
  rarity?: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  traits?: Array<{ trait_type: string; value: string }>;
}

// Legacy export for backward compatibility
export type CreateListingForm = CreateCardListingForm;

export interface UseCreateCardListingReturn {
  form: CreateCardListingForm;
  tagInput: string;
  creating: boolean;
  selectedSet: DesignSet | undefined;
  updateForm: (updates: Partial<CreateCardListingForm>) => void;
  setTagInput: (value: string) => void;
  addTag: (tagName: string) => void;
  removeTag: (tagToRemove: string) => void;
  handleSubmit: (e: React.FormEvent, username?: string) => Promise<CardMarketplaceListing | null>;
  resetForm: (defaultTitle?: string) => void;
}

// Legacy export for backward compatibility
export type UseCreateListingReturn = UseCreateCardListingReturn;

const defaultForm: CreateCardListingForm = {
  designSetId: '',
  title: '',
  description: '',
  priceCredits: 180,
  sellerHandle: '',
  stockLimit: null,
  tags: [],
};

export function useCreateCardListing(
  designSets: DesignSet[],
  onSuccess?: (listing: CardMarketplaceListing) => void
): UseCreateCardListingReturn {
  const marketplace = useMarketplace();
  const [form, setForm] = useState<CreateCardListingForm>(defaultForm);
  const [tagInput, setTagInput] = useState('');

  // Get creating state from context
  const creating = marketplace.isCreating;

  const selectedSet = useMemo(
    () => designSets.find((set) => set.setId === form.designSetId),
    [designSets, form.designSetId]
  );

  const updateForm = useCallback((updates: Partial<CreateCardListingForm>) => {
    setForm((prev) => ({ ...prev, ...updates }));
  }, []);

  const addTag = useCallback((tagName: string) => {
    const normalized = tagName.toLowerCase().trim().replace(/\s+/g, '-');
    if (
      normalized &&
      normalized.length >= 2 &&
      !form.tags.includes(normalized) &&
      form.tags.length < 10
    ) {
      setForm((prev) => ({ ...prev, tags: [...prev.tags, normalized] }));
      setTagInput('');
    }
  }, [form.tags]);

  const removeTag = useCallback((tagToRemove: string) => {
    setForm((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tagToRemove) }));
  }, []);

  const handleSubmit = useCallback(async (
    e: React.FormEvent,
    username?: string
  ): Promise<CardMarketplaceListing | null> => {
    e.preventDefault();
    if (!form.designSetId) {
      throw new Error('Pick a design set to list');
    }

    const request: CreateListingRequest = {
      designSetId: form.designSetId,
      title: form.title || 'New design set',
      description: form.description,
      priceCredits: form.priceCredits,
      sellerHandle: form.sellerHandle || username,
      stockLimit: form.stockLimit || null,
      tags: form.tags.length > 0 ? form.tags : undefined,
    };

    try {
      const listing = await marketplace.createListing(request);
      onSuccess?.(listing);
      return listing;
    } catch (error) {
      throw error;
    }
  }, [form, marketplace.createListing, onSuccess]);

  const resetForm = useCallback((defaultTitle?: string) => {
    setForm((prev) => ({
      ...prev,
      title: defaultTitle || prev.title,
      description: '',
      tags: [],
    }));
    setTagInput('');
  }, []);

  return {
    form,
    tagInput,
    creating,
    selectedSet,
    updateForm,
    setTagInput,
    addTag,
    removeTag,
    handleSubmit,
    resetForm,
  };
}

// Legacy export for backward compatibility
export const useCreateListing = useCreateCardListing;
