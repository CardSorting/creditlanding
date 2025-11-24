'use client';

import { useRouter } from 'next/navigation';
import { ArrowRight, Store, ShieldCheck, Coins, RefreshCw, X } from 'lucide-react';
import { DesignSet } from '../../services/userDesigns';
import { Tag } from '../../services/cardMarketplace';
import { CreateCardListingForm as FormType } from '../../hooks/useCreateCardListing';

interface CreateListingFormProps {
  form: FormType;
  designSets: DesignSet[];
  selectedSet: DesignSet | undefined;
  popularTags: Tag[];
  tagInput: string;
  creating: boolean;
  onFormChange: (updates: Partial<FormType>) => void;
  onTagInputChange: (value: string) => void;
  onAddTag: (tagName: string) => void;
  onRemoveTag: (tag: string) => void;
  onTagInputKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => Promise<void>;
}

function DesignPreview({ designSet }: { designSet: DesignSet | undefined }) {
  if (!designSet) return null;
  return (
    <div className="grid grid-cols-2 gap-3">
      {designSet.designs.slice(0, 2).map((design) => (
        <div
          key={design.id}
          className="relative overflow-hidden rounded-xl border border-white/10 bg-slate-900/60"
        >
          <img
            src={design.image_data_url}
            alt={design.name}
            className="h-28 w-full object-cover"
          />
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent p-2 text-xs text-white">
            {design.variant_type.toUpperCase()} • {design.name}
          </div>
        </div>
      ))}
    </div>
  );
}

export function CreateListingForm({
  form,
  designSets,
  selectedSet,
  popularTags,
  tagInput,
  creating,
  onFormChange,
  onTagInputChange,
  onAddTag,
  onRemoveTag,
  onTagInputKeyDown,
  onSubmit,
}: CreateListingFormProps) {
  const router = useRouter();

  if (designSets.length === 0) {
    return (
      <div className="rounded-2xl bg-slate-900/70 p-6 ring-1 ring-white/10 backdrop-blur scroll-mt-20">
        <div className="flex items-center gap-3">
          <Store className="h-5 w-5 text-indigo-300" />
          <div>
            <div className="text-sm text-slate-400">Create a listing</div>
            <h3 className="text-xl font-semibold">Sell a design set for credits</h3>
          </div>
        </div>
        <div className="mt-6 rounded-xl border border-dashed border-white/10 p-6 text-slate-300">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="font-semibold text-white">You need a design set first</div>
              <p className="text-sm text-slate-400">
                Create an alpha/beta pair in the designer, then return to list it.
              </p>
            </div>
            <button
              onClick={() => router.push('/designer')}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30"
            >
              Open Designer
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="create-listing" className="rounded-2xl bg-slate-900/80 backdrop-blur-sm p-8 ring-1 ring-white/10 scroll-mt-20">
      <div className="flex items-center gap-4 mb-6">
        <div className="rounded-xl bg-indigo-500/10 p-3 ring-1 ring-indigo-400/30">
          <Store className="h-6 w-6 text-indigo-300" />
        </div>
        <div>
          <div className="text-sm font-semibold text-slate-400 uppercase tracking-wide">Create a listing</div>
          <h3 className="text-2xl font-bold text-white">Sell a design set for credits</h3>
        </div>
      </div>

      <form className="space-y-6" onSubmit={onSubmit}>
        <div className="grid gap-3 md:grid-cols-[260px,1fr] md:items-start">
          <div className="space-y-3">
            <label className="text-sm text-slate-300">Design set</label>
            <select
              value={form.designSetId}
              onChange={(e) => onFormChange({ designSetId: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
            >
              {designSets.map((set) => (
                <option key={set.setId} value={set.setId}>
                  {set.designs[0]?.name || 'Untitled'} • {set.designs.length} variants
                </option>
              ))}
            </select>
            <DesignPreview designSet={selectedSet} />
          </div>
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-slate-300 mb-2 block">Title</label>
                <input
                  value={form.title}
                  onChange={(e) => onFormChange({ title: e.target.value })}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-2.5 text-sm text-white focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20 transition-all"
                  placeholder="Holographic duo set"
                  required
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-300 mb-2 block">Price (credits)</label>
                <input
                  type="number"
                  min={1}
                  value={form.priceCredits}
                  onChange={(e) => onFormChange({ priceCredits: Number(e.target.value) })}
                  className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-2.5 text-sm text-white focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20 transition-all"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-300 mb-2 block">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => onFormChange({ description: e.target.value })}
                rows={3}
                className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-4 py-2.5 text-sm text-white focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/20 transition-all"
                placeholder="Tell buyers what makes this set special…"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-300 mb-2 block">Tags (up to 10)</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {form.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-medium text-indigo-200 ring-1 ring-indigo-400/40"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => onRemoveTag(tag)}
                      className="hover:text-indigo-100"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                {form.tags.length < 10 && (
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => onTagInputChange(e.target.value)}
                    onKeyDown={onTagInputKeyDown}
                    className="flex-1 min-w-[120px] rounded-full border border-white/10 bg-slate-950/70 px-3 py-1 text-xs text-white focus:border-indigo-400 focus:outline-none"
                    placeholder="Add tag..."
                  />
                )}
              </div>
              {popularTags.length > 0 && form.tags.length < 10 && (
                <div className="mt-2">
                  <div className="mb-1 text-xs text-slate-400">Popular tags:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {popularTags.slice(0, 8).map((tag) => (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => onAddTag(tag.name)}
                        disabled={form.tags.includes(tag.name)}
                        className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-slate-300 ring-1 ring-white/10 hover:bg-white/10 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {tag.displayName}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div>
              <label className="text-sm text-slate-300">Public handle (optional)</label>
              <input
                value={form.sellerHandle}
                onChange={(e) => onFormChange({ sellerHandle: e.target.value })}
                className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                placeholder="your-handle"
              />
            </div>
            <div>
              <label className="text-sm text-slate-300">
                Stock limit (optional - leave empty for unlimited)
              </label>
              <input
                type="number"
                min={1}
                value={form.stockLimit || ''}
                onChange={(e) =>
                  onFormChange({
                    stockLimit: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
                placeholder="Unlimited"
              />
              <p className="mt-1 text-xs text-slate-400">
                Leave empty for unlimited stock. Set a number to limit how many can be sold.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white/5 px-4 py-3 text-sm text-slate-300 ring-1 ring-white/10">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-300" />
                Credit-only listing. No payout processing enabled.
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Coins className="h-4 w-4" />
                Credits move between wallets instantly.
              </div>
            </div>

            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {creating ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Publishing…
                </>
              ) : (
                <>
                  <Store className="h-4 w-4" />
                  Publish listing
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

