import { useState, useMemo } from 'react';
import { createMarketplaceListing, CardMarketplaceListing } from '../services/cardMarketplace';
import { DesignSet } from '../services/userDesigns';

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
  const [form, setForm] = useState<CreateCardListingForm>(defaultForm);
  const [tagInput, setTagInput] = useState('');
  const [creating, setCreating] = useState(false);

  const selectedSet = useMemo(
    () => designSets.find((set) => set.setId === form.designSetId),
    [designSets, form.designSetId]
  );

  const updateForm = (updates: Partial<CreateCardListingForm>) => {
    setForm((prev) => ({ ...prev, ...updates }));
  };

  const addTag = (tagName: string) => {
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
  };

  const removeTag = (tagToRemove: string) => {
    setForm((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tagToRemove) }));
  };

  const handleSubmit = async (
    e: React.FormEvent,
    username?: string
  ): Promise<CardMarketplaceListing | null> => {
    e.preventDefault();
    if (!form.designSetId) {
      throw new Error('Pick a design set to list');
    }

    try {
      setCreating(true);
      const payload: any = {
        designSetId: form.designSetId,
        title: form.title || 'New design set',
        description: form.description,
        priceCredits: form.priceCredits,
        sellerHandle: form.sellerHandle || username,
        stockLimit: form.stockLimit || null,
        tags: form.tags.length > 0 ? form.tags : undefined,
      };

      // Add drop fields if this is a drop
      if (form.isDrop) {
        payload.isDrop = true;
        if (form.dropStartTime) payload.dropStartTime = form.dropStartTime;
        if (form.dropEndTime) payload.dropEndTime = form.dropEndTime;
        if (form.dropTeaser) payload.dropTeaser = form.dropTeaser;
        // Metadata fields (stored in description or tags for now, can be extended)
        if (form.collectionName) {
          payload.description = (payload.description || '') + `\n\nCollection: ${form.collectionName}`;
        }
        if (form.rarity) {
          payload.tags = [...(payload.tags || []), `rarity:${form.rarity}`];
        }
        // Add NFT metadata fields directly (not in description)
        if (form.collectionName) {
          payload.collectionName = form.collectionName;
        }
        if (form.rarity) {
          payload.rarity = form.rarity;
        }
        if (form.traits && form.traits.length > 0) {
          payload.traits = form.traits.filter(t => t.trait_type && t.value);
        }
      }

      const listing = await createMarketplaceListing(payload);
      onSuccess?.(listing);
      return listing;
    } finally {
      setCreating(false);
    }
  };

  const resetForm = (defaultTitle?: string) => {
    setForm((prev) => ({
      ...prev,
      title: defaultTitle || prev.title,
      description: '',
      tags: [],
    }));
    setTagInput('');
  };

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

