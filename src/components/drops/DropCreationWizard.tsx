'use client';

import { useState, useCallback, useMemo } from 'react';
import {
  Sparkles,
  Calendar,
  Clock,
  Eye,
  Check,
  ArrowRight,
  ArrowLeft,
  Zap,
  Coins,
  Layers,
  Info,
} from 'lucide-react';
import { DesignSet } from '../../services/userDesigns';
import { calculateDropCost } from '../../utils/dropCost';

export interface DropFormData {
  // Basic info
  designSetId: string;
  title: string;
  description: string;
  dropTeaser: string;
  primaryVariantType?: 'alpha' | 'beta'; // Which variant to use as primary/preview image
  
  // Pricing & Stock
  priceCredits: number;
  stockLimit: number;
  
  // Scheduling
  dropStartTime: string; // ISO datetime string
  dropEndTime: string | null;
  
  // NFT-like metadata
  collectionName: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  traits: Array<{ trait_type: string; value: string }>;
  
  // Tags
  tags: string[];
  sellerHandle: string;
}

interface DropCreationWizardProps {
  designSets: DesignSet[];
  selectedSet: DesignSet | undefined;
  formData: DropFormData;
  onFormDataChange: (updates: Partial<DropFormData>) => void;
  onComplete: (data: DropFormData) => void;
  onCancel: () => void;
}

const STEPS = [
  { id: 'basic', label: 'Basic Info', icon: Sparkles },
  { id: 'schedule', label: 'Schedule', icon: Calendar },
  { id: 'metadata', label: 'Metadata', icon: Layers },
  { id: 'preview', label: 'Preview', icon: Eye },
] as const;

const COST_PRESETS = [
  { label: 'Small', supply: 100 },
  { label: 'Medium', supply: 500 },
  { label: 'Large', supply: 1000 },
  { label: 'XL', supply: 5000 },
] as const;

type StepId = typeof STEPS[number]['id'];

export function DropCreationWizard({
  designSets,
  selectedSet,
  formData,
  onFormDataChange,
  onComplete,
  onCancel,
}: DropCreationWizardProps) {
  const [currentStep, setCurrentStep] = useState<StepId>('basic');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const currentStepIndex = STEPS.findIndex(s => s.id === currentStep);
  const canGoNext = useMemo(() => {
    switch (currentStep) {
      case 'basic':
        return !!(formData.designSetId && formData.title && formData.stockLimit && formData.priceCredits);
      case 'schedule':
        return !!formData.dropStartTime;
      case 'metadata':
        return true; // Optional fields
      case 'preview':
        return true;
      default:
        return false;
    }
  }, [currentStep, formData]);

  const validateStep = useCallback((step: StepId): boolean => {
    const newErrors: Record<string, string> = {};
    
    switch (step) {
      case 'basic':
        if (!formData.designSetId) {
          newErrors.designSetId = 'Select a design set';
        }
        if (!formData.title || formData.title.length < 3) newErrors.title = 'Title must be at least 3 characters';
        if (!formData.stockLimit || formData.stockLimit < 1) newErrors.stockLimit = 'Stock limit must be at least 1';
        if (!formData.priceCredits || formData.priceCredits < 10) newErrors.priceCredits = 'Price must be at least 10 credits';
        break;
      case 'schedule':
        if (!formData.dropStartTime) {
          newErrors.dropStartTime = 'Drop start time is required';
        } else {
          const startTime = new Date(formData.dropStartTime);
          const now = new Date();
          const minTime = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour from now
          
          if (startTime <= now) {
            newErrors.dropStartTime = 'Start time must be in the future';
          } else if (startTime < minTime) {
            newErrors.dropStartTime = 'Start time must be at least 1 hour from now';
          }
          
          if (formData.dropEndTime) {
            const endTime = new Date(formData.dropEndTime);
            if (endTime <= startTime) {
              newErrors.dropEndTime = 'End time must be after start time';
            }
          }
        }
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, designSets]);

  const handleNext = useCallback(() => {
    if (!validateStep(currentStep)) return;
    
    const nextIndex = currentStepIndex + 1;
    if (nextIndex < STEPS.length) {
      setCurrentStep(STEPS[nextIndex].id);
    } else {
      onComplete(formData);
    }
  }, [currentStep, currentStepIndex, validateStep, formData, onComplete]);

  const handlePrevious = useCallback(() => {
    const prevIndex = currentStepIndex - 1;
    if (prevIndex >= 0) {
      setCurrentStep(STEPS[prevIndex].id);
    }
  }, [currentStepIndex]);

  const handleAddTrait = useCallback(() => {
    onFormDataChange({
      traits: [...formData.traits, { trait_type: '', value: '' }],
    });
  }, [formData.traits, onFormDataChange]);

  const handleUpdateTrait = useCallback((index: number, updates: Partial<{ trait_type: string; value: string }>) => {
    const newTraits = [...formData.traits];
    newTraits[index] = { ...newTraits[index], ...updates };
    onFormDataChange({ traits: newTraits });
  }, [formData.traits, onFormDataChange]);

  const handleRemoveTrait = useCallback((index: number) => {
    onFormDataChange({
      traits: formData.traits.filter((_, i) => i !== index),
    });
  }, [formData.traits, onFormDataChange]);

  // Calculate mint statistics
  const mintStats = useMemo(() => {
    const startTime = formData.dropStartTime ? new Date(formData.dropStartTime) : null;
    const now = new Date();
    const timeUntilStart = startTime ? Math.max(0, startTime.getTime() - now.getTime()) : null;
    
    return {
      totalSupply: formData.stockLimit || 0,
      available: formData.stockLimit || 0,
      price: formData.priceCredits || 0,
      timeUntilStart,
      rarity: formData.rarity || 'common',
    };
  }, [formData]);

  const dropCost = useMemo(() => calculateDropCost(formData.stockLimit || 0), [formData.stockLimit]);
  const presetCosts = useMemo(
    () =>
      COST_PRESETS.map((preset) => ({
        ...preset,
        totalCost: calculateDropCost(preset.supply).totalCost,
      })),
    []
  );

  return (
    <div className="rounded-2xl bg-gradient-to-br from-slate-900/95 via-slate-950/95 to-slate-900/95 backdrop-blur-xl border border-white/10 p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="rounded-xl bg-gradient-to-br from-amber-500/20 to-fuchsia-500/20 p-3 ring-1 ring-amber-400/30">
            <Sparkles className="h-6 w-6 text-amber-300" />
          </div>
          <div>
            <div className="text-sm font-semibold text-amber-200 uppercase tracking-wide">Create a Drop</div>
            <h3 className="text-2xl font-bold text-white">NFT-Style Limited Release</h3>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center gap-2">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            const isActive = step.id === currentStep;
            const isCompleted = currentStepIndex > index;
            
            return (
              <div key={step.id} className="flex items-center flex-1">
                <div className="flex items-center gap-2 flex-1">
                  <div
                    className={`flex items-center justify-center w-10 h-10 rounded-full transition-all ${
                      isActive
                        ? 'bg-gradient-to-br from-amber-500 to-fuchsia-500 ring-2 ring-amber-400/50'
                        : isCompleted
                        ? 'bg-emerald-500/20 ring-1 ring-emerald-400/50'
                        : 'bg-slate-800/50 ring-1 ring-white/10'
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-5 w-5 text-emerald-300" />
                    ) : (
                      <Icon className={`h-5 w-5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    )}
                  </div>
                  <div className="hidden sm:block flex-1">
                    <div className={`text-xs font-semibold ${isActive ? 'text-white' : 'text-slate-400'}`}>
                      {step.label}
                    </div>
                  </div>
                </div>
                {index < STEPS.length - 1 && (
                  <div className={`h-px flex-1 mx-2 ${isCompleted ? 'bg-emerald-500/50' : 'bg-slate-700/50'}`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="mb-8 min-h-[400px]">
        {currentStep === 'basic' && (
          <div className="space-y-6">
            <div>
              <label className="text-sm font-semibold text-slate-300 mb-2 block">
                Design Set <span className="text-red-400">*</span>
              </label>
              <select
                value={formData.designSetId}
                onChange={(e) => onFormDataChange({ designSetId: e.target.value })}
                className={`w-full rounded-xl border px-4 py-3 text-sm text-white bg-slate-950/70 focus:outline-none focus:ring-2 transition-all ${
                  errors.designSetId
                    ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20'
                    : 'border-white/10 focus:border-amber-400 focus:ring-amber-400/20'
                }`}
              >
                <option value="">Select a design set...</option>
                {designSets.map((set) => (
                  <option key={set.setId} value={set.setId}>
                    {set.designs[0]?.name || 'Untitled'} • {set.designs.length} variants
                  </option>
                ))}
              </select>
              {errors.designSetId && (
                <p className="mt-1 text-xs text-red-400">{errors.designSetId}</p>
              )}

              {/* Variant Preview and Selection */}
              {selectedSet && selectedSet.designs.length > 0 && (
                <div className="mt-4 rounded-xl bg-slate-800/50 border border-white/10 p-4">
                  <label className="text-sm font-semibold text-slate-300 mb-3 block">
                    Select Primary Variant (Preview Image)
                  </label>
                  <p className="text-xs text-slate-400 mb-3">
                    Choose which variant (Alpha or Beta) should be used as the preview image for your drop.
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    {selectedSet.designs.map((design) => {
                      const isSelected = formData.primaryVariantType === design.variant_type || 
                        (!formData.primaryVariantType && design.variant_type === 'alpha');
                      return (
                        <button
                          key={design.id}
                          type="button"
                          onClick={() => onFormDataChange({ primaryVariantType: design.variant_type })}
                          className={`relative rounded-xl border-2 transition-all overflow-hidden ${
                            isSelected
                              ? 'border-amber-400 ring-2 ring-amber-400/30'
                              : 'border-white/10 hover:border-white/20'
                          }`}
                        >
                          <div className="aspect-square relative">
                            <img
                              src={design.image_data_url}
                              alt={design.name}
                              className="w-full h-full object-cover"
                            />
                            <div className={`absolute inset-0 ${
                              isSelected ? 'bg-amber-500/20' : 'bg-black/20'
                            } transition-colors`} />
                            <div className={`absolute top-2 left-2 px-2 py-1 rounded text-xs font-bold ${
                              design.variant_type === 'alpha'
                                ? 'bg-indigo-500/90 text-white'
                                : 'bg-fuchsia-500/90 text-white'
                            }`}>
                              {design.variant_type.toUpperCase()}
                            </div>
                            {isSelected && (
                              <div className="absolute top-2 right-2">
                                <div className="rounded-full bg-amber-400 p-1">
                                  <Check className="h-3 w-3 text-slate-900" />
                                </div>
                              </div>
                            )}
                          </div>
                          <div className="p-2 text-center">
                            <div className={`text-xs font-semibold ${
                              isSelected ? 'text-amber-300' : 'text-slate-400'
                            }`}>
                              {design.name}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-slate-300 mb-2 block">
                  Drop Title <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => onFormDataChange({ title: e.target.value })}
                  placeholder="Limited Edition Collection #1"
                  className={`w-full rounded-xl border px-4 py-3 text-sm text-white bg-slate-950/70 focus:outline-none focus:ring-2 transition-all ${
                    errors.title
                      ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-white/10 focus:border-amber-400 focus:ring-amber-400/20'
                  }`}
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-red-400">{errors.title}</p>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-300 mb-2 block">
                  Price (Credits) <span className="text-red-400">*</span>
                </label>
                <input
                  type="number"
                  min={10}
                  value={formData.priceCredits || ''}
                  onChange={(e) => onFormDataChange({ priceCredits: Number(e.target.value) })}
                  className={`w-full rounded-xl border px-4 py-3 text-sm text-white bg-slate-950/70 focus:outline-none focus:ring-2 transition-all ${
                    errors.priceCredits
                      ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-white/10 focus:border-amber-400 focus:ring-amber-400/20'
                  }`}
                />
                {errors.priceCredits && (
                  <p className="mt-1 text-xs text-red-400">{errors.priceCredits}</p>
                )}
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-300 mb-2 block">
                Stock Limit (Total Supply) <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  min={1}
                  max={10000}
                  value={formData.stockLimit || ''}
                  onChange={(e) => onFormDataChange({ stockLimit: Number(e.target.value) })}
                  placeholder="100"
                  className={`w-full rounded-xl border px-4 py-3 text-sm text-white bg-slate-950/70 focus:outline-none focus:ring-2 transition-all ${
                    errors.stockLimit
                      ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20'
                      : 'border-white/10 focus:border-amber-400 focus:ring-amber-400/20'
                  }`}
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  units
                </div>
              </div>
              {errors.stockLimit && (
                <p className="mt-1 text-xs text-red-400">{errors.stockLimit}</p>
              )}
              <p className="mt-2 text-xs text-slate-400 flex items-start gap-2">
                <Info className="h-4 w-4 mt-0.5 shrink-0" />
                Like NFT mints, this sets the total supply. Once sold out, the drop ends.
              </p>

              <div className="mt-4 rounded-2xl border border-white/10 bg-slate-900/60 p-4">
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span>Base drop cost</span>
                  <span className="font-semibold text-white">{dropCost.baseCost.toLocaleString()} credits</span>
                </div>
                <div className="flex items-center justify-between text-sm text-slate-300 mt-2">
                  <span>Generation ({dropCost.totalTokens} tokens)</span>
                  <span className="font-semibold text-white">
                    {(dropCost.totalTokens * dropCost.generationCostPerToken).toLocaleString()} credits
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-base font-bold text-emerald-300">
                  <span>Total estimated credits</span>
                  <span>{dropCost.totalCost.toLocaleString()}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Estimated production time:{' '}
                  {dropCost.estimatedTimeMinutes === 0
                    ? '< 1 minute'
                    : `${dropCost.estimatedTimeMinutes} minute${dropCost.estimatedTimeMinutes === 1 ? '' : 's'}`}
                </p>

                <div className="mt-4 grid gap-3 text-xs text-slate-400 sm:grid-cols-2">
                  {presetCosts.map((preset) => (
                    <div key={preset.supply} className="rounded-xl border border-white/5 bg-slate-950/50 px-3 py-2 flex items-center justify-between">
                      <span>{preset.label} ({preset.supply})</span>
                      <span className="font-semibold text-white">{preset.totalCost.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-300 mb-2 block">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => onFormDataChange({ description: e.target.value })}
                rows={4}
                placeholder="Describe your drop, its uniqueness, and what makes it special..."
                className="w-full rounded-xl border border-white/10 px-4 py-3 text-sm text-white bg-slate-950/70 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20 transition-all"
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-300 mb-2 block">
                Drop Teaser (Shown Before Drop Goes Live)
              </label>
              <textarea
                value={formData.dropTeaser}
                onChange={(e) => onFormDataChange({ dropTeaser: e.target.value })}
                rows={2}
                placeholder="Coming soon! Limited to 100 units. Get ready..."
                className="w-full rounded-xl border border-white/10 px-4 py-3 text-sm text-white bg-slate-950/70 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20 transition-all"
              />
              <p className="mt-1 text-xs text-slate-400">
                This text appears before the drop goes live to build anticipation.
              </p>
            </div>
          </div>
        )}

        {currentStep === 'schedule' && (
          <div className="space-y-6">
            <div className="rounded-xl bg-amber-500/10 border border-amber-400/20 p-4 mb-6">
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-amber-300 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-amber-200 mb-1">Scheduling Your Drop</div>
                  <p className="text-xs text-slate-300">
                    Drops must be scheduled at least 1 hour in advance. Choose a time when your audience is most active.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-300 mb-2 block">
                Drop Start Time <span className="text-red-400">*</span>
              </label>
              <input
                type="datetime-local"
                value={formData.dropStartTime ? new Date(formData.dropStartTime).toISOString().slice(0, 16) : ''}
                onChange={(e) => {
                  if (e.target.value) {
                    const date = new Date(e.target.value);
                    onFormDataChange({ dropStartTime: date.toISOString() });
                  }
                }}
                min={new Date(Date.now() + 60 * 60 * 1000).toISOString().slice(0, 16)}
                className={`w-full rounded-xl border px-4 py-3 text-sm text-white bg-slate-950/70 focus:outline-none focus:ring-2 transition-all ${
                  errors.dropStartTime
                    ? 'border-red-500/50 focus:border-red-500 focus:ring-red-500/20'
                    : 'border-white/10 focus:border-amber-400 focus:ring-amber-400/20'
                }`}
              />
              {errors.dropStartTime && (
                <p className="mt-1 text-xs text-red-400">{errors.dropStartTime}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-300 mb-2 block">
                Drop End Time (Optional)
              </label>
              <input
                type="datetime-local"
                value={formData.dropEndTime ? new Date(formData.dropEndTime).toISOString().slice(0, 16) : ''}
                onChange={(e) => {
                  if (e.target.value) {
                    const date = new Date(e.target.value);
                    onFormDataChange({ dropEndTime: date.toISOString() });
                  } else {
                    onFormDataChange({ dropEndTime: null });
                  }
                }}
                min={formData.dropStartTime ? new Date(formData.dropStartTime).toISOString().slice(0, 16) : undefined}
                className="w-full rounded-xl border border-white/10 px-4 py-3 text-sm text-white bg-slate-950/70 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/20 transition-all"
              />
              {errors.dropEndTime && (
                <p className="mt-1 text-xs text-red-400">{errors.dropEndTime}</p>
              )}
              <p className="mt-2 text-xs text-slate-400">
                Leave empty for no end time. Drop will end when stock runs out or manually.
              </p>
            </div>

            {formData.dropStartTime && (
              <div className="rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-400/20 p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Calendar className="h-5 w-5 text-indigo-300" />
                  <div className="text-sm font-semibold text-white">Drop Schedule Preview</div>
                </div>
                <div className="space-y-2 text-sm text-slate-300">
                  <div>
                    <span className="text-slate-400">Starts:</span>{' '}
                    {new Date(formData.dropStartTime).toLocaleString()}
                  </div>
                  {formData.dropEndTime && (
                    <div>
                      <span className="text-slate-400">Ends:</span>{' '}
                      {new Date(formData.dropEndTime).toLocaleString()}
                    </div>
                  )}
                  {!formData.dropEndTime && (
                    <div className="text-xs text-slate-400">No end time - ends when sold out</div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {currentStep === 'metadata' && (
          <div className="space-y-6">
            <div className="rounded-xl bg-indigo-500/10 border border-indigo-400/20 p-4 mb-6">
              <div className="flex items-start gap-3">
                <Layers className="h-5 w-5 text-indigo-300 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-indigo-200 mb-1">NFT-Style Metadata</div>
                  <p className="text-xs text-slate-300">
                    Add metadata to make your drop more discoverable and valuable, similar to NFT traits.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-slate-300 mb-2 block">
                  Collection Name
                </label>
                <input
                  type="text"
                  value={formData.collectionName}
                  onChange={(e) => onFormDataChange({ collectionName: e.target.value })}
                  placeholder="My Awesome Collection"
                  className="w-full rounded-xl border border-white/10 px-4 py-3 text-sm text-white bg-slate-950/70 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20 transition-all"
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-300 mb-2 block">
                  Rarity Tier
                </label>
                <select
                  value={formData.rarity}
                  onChange={(e) => onFormDataChange({ rarity: e.target.value as DropFormData['rarity'] })}
                  className="w-full rounded-xl border border-white/10 px-4 py-3 text-sm text-white bg-slate-950/70 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20 transition-all"
                >
                  <option value="common">Common</option>
                  <option value="uncommon">Uncommon</option>
                  <option value="rare">Rare</option>
                  <option value="epic">Epic</option>
                  <option value="legendary">Legendary</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-300 mb-2 block">
                Traits (Optional)
              </label>
              <p className="text-xs text-slate-400 mb-3">
                Add traits like NFT metadata (e.g., Background: Blue, Style: Abstract)
              </p>
              <div className="space-y-3">
                {formData.traits.map((trait, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      value={trait.trait_type}
                      onChange={(e) => handleUpdateTrait(index, { trait_type: e.target.value })}
                      placeholder="Trait type (e.g., Background)"
                      className="flex-1 rounded-xl border border-white/10 px-3 py-2 text-sm text-white bg-slate-950/70 focus:border-indigo-400 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={trait.value}
                      onChange={(e) => handleUpdateTrait(index, { value: e.target.value })}
                      placeholder="Value (e.g., Blue)"
                      className="flex-1 rounded-xl border border-white/10 px-3 py-2 text-sm text-white bg-slate-950/70 focus:border-indigo-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveTrait(index)}
                      className="rounded-xl border border-red-500/50 px-3 py-2 text-sm text-red-300 hover:bg-red-500/10 transition-all"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={handleAddTrait}
                  className="w-full rounded-xl border border-dashed border-white/20 px-4 py-2 text-sm text-slate-300 hover:border-indigo-400 hover:text-indigo-300 transition-all"
                >
                  + Add Trait
                </button>
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-300 mb-2 block">
                Tags
              </label>
              <input
                type="text"
                value={formData.tags.join(', ')}
                onChange={(e) => onFormDataChange({ tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean) })}
                placeholder="limited, exclusive, premium (comma-separated)"
                className="w-full rounded-xl border border-white/10 px-4 py-3 text-sm text-white bg-slate-950/70 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20 transition-all"
              />
            </div>
          </div>
        )}

        {currentStep === 'preview' && (
          <div className="space-y-6">
            <div className="rounded-xl bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-400/20 p-4 mb-6">
              <div className="flex items-start gap-3">
                <Eye className="h-5 w-5 text-emerald-300 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-emerald-200 mb-1">Drop Preview</div>
                  <p className="text-xs text-slate-300">
                    Review your drop details before publishing. This is how buyers will see it.
                  </p>
                </div>
              </div>
            </div>

            {/* Drop Preview Card */}
            <div className="rounded-2xl bg-gradient-to-br from-slate-900/80 to-slate-950/80 border border-white/10 p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-200 ring-1 ring-amber-400/50 mb-2">
                    <Zap className="h-3 w-3" />
                    UPCOMING DROP
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">{formData.title}</h3>
                  {formData.collectionName && (
                    <p className="text-sm text-slate-400">Collection: {formData.collectionName}</p>
                  )}
                </div>
                {formData.rarity && (
                  <div className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                    formData.rarity === 'legendary' ? 'bg-purple-500/20 text-purple-200 ring-1 ring-purple-400/50' :
                    formData.rarity === 'epic' ? 'bg-pink-500/20 text-pink-200 ring-1 ring-pink-400/50' :
                    formData.rarity === 'rare' ? 'bg-blue-500/20 text-blue-200 ring-1 ring-blue-400/50' :
                    formData.rarity === 'uncommon' ? 'bg-green-500/20 text-green-200 ring-1 ring-green-400/50' :
                    'bg-slate-500/20 text-slate-200 ring-1 ring-slate-400/50'
                  }`}>
                    {formData.rarity.toUpperCase()}
                  </div>
                )}
              </div>

              {formData.description && (
                <p className="text-sm text-slate-300 mb-4">{formData.description}</p>
              )}

              {/* Mint Stats */}
              <div className="grid grid-cols-3 gap-4 mb-4 p-4 rounded-xl bg-slate-900/50">
                <div>
                  <div className="text-xs text-slate-400 mb-1">Total Supply</div>
                  <div className="text-lg font-bold text-white">{mintStats.totalSupply}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">Price</div>
                  <div className="text-lg font-bold text-white flex items-center gap-1">
                    <Coins className="h-4 w-4" />
                    {mintStats.price}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">Available</div>
                  <div className="text-lg font-bold text-emerald-300">{mintStats.available}</div>
                </div>
              </div>

              {/* Schedule */}
              {formData.dropStartTime && (
                <div className="mb-4 p-4 rounded-xl bg-slate-900/50">
                  <div className="flex items-center gap-2 text-sm text-slate-300 mb-2">
                    <Clock className="h-4 w-4" />
                    <span className="font-semibold">Drop Schedule</span>
                  </div>
                  <div className="text-sm text-slate-400">
                    Starts: {new Date(formData.dropStartTime).toLocaleString()}
                  </div>
                  {formData.dropEndTime && (
                    <div className="text-sm text-slate-400">
                      Ends: {new Date(formData.dropEndTime).toLocaleString()}
                    </div>
                  )}
                </div>
              )}

              {/* Traits */}
              {formData.traits.length > 0 && (
                <div className="mb-4">
                  <div className="text-sm font-semibold text-slate-300 mb-2">Traits</div>
                  <div className="flex flex-wrap gap-2">
                    {formData.traits.filter(t => t.trait_type && t.value).map((trait, i) => (
                      <div key={i} className="rounded-lg bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-200 ring-1 ring-indigo-400/30">
                        <span className="text-slate-400">{trait.trait_type}:</span> {trait.value}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tags */}
              {formData.tags.length > 0 && (
                <div>
                  <div className="text-sm font-semibold text-slate-300 mb-2">Tags</div>
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map((tag, i) => (
                      <span key={i} className="rounded-full bg-slate-700/50 px-3 py-1 text-xs text-slate-300">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between pt-6 border-t border-white/10">
        <button
          type="button"
          onClick={currentStepIndex === 0 ? onCancel : handlePrevious}
          className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 ring-1 ring-white/10 hover:bg-white/10 transition-all"
        >
          <ArrowLeft className="h-4 w-4" />
          {currentStepIndex === 0 ? 'Cancel' : 'Previous'}
        </button>

        <div className="text-xs text-slate-400">
          Step {currentStepIndex + 1} of {STEPS.length}
        </div>

        <button
          type="button"
          onClick={handleNext}
          disabled={!canGoNext}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-fuchsia-500 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-amber-500/30 hover:shadow-xl hover:shadow-amber-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {currentStepIndex === STEPS.length - 1 ? 'Publish Drop' : 'Next'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

