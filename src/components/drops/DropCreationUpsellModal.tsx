import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Zap, Timer, ShieldCheck, X, CheckCircle } from 'lucide-react';
import { DropCostBreakdown } from '../../utils/dropCost';

interface DropCreationUpsellModalProps {
  avatarPreviews: string[];
  isOpen: boolean;
  onProceed: () => void;
  onDismiss: () => void;
  dropCost?: DropCostBreakdown;
}

const BENEFITS = [
  'Generate unique trait combinations automatically',
  'Limited-edition NFT-style ownership tokens',
  'Automated rarity balancing and curation',
  'Scheduled drops with countdown timers',
];

export function DropCreationUpsellModal({
  avatarPreviews,
  isOpen,
  onProceed,
  onDismiss,
  dropCost,
}: DropCreationUpsellModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md px-4 py-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-950 via-slate-900/95 to-slate-950 shadow-2xl"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
          >
            <button
              onClick={onDismiss}
              className="absolute right-4 top-4 rounded-full border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 transition-colors"
              aria-label="Close drop upsell modal"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid gap-8 p-8 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-4 py-1 text-xs font-semibold text-emerald-200 ring-1 ring-emerald-500/30">
                  <Sparkles className="h-4 w-4" />
                  Avatar → Drop Automation
                </div>
                <h2 className="mt-5 text-3xl font-bold text-white">
                  Turn this avatar into a limited drop
                </h2>
                <p className="mt-3 text-slate-300">
                  Package your freshly generated avatar into a curated drop collection. The system
                  handles trait generation, rarity calculations, and scheduling automatically.
                </p>

                <div className="mt-6 grid gap-3">
                  {BENEFITS.map((benefit) => (
                    <div
                      key={benefit}
                      className="flex items-start gap-3 rounded-2xl border border-white/5 bg-white/5/5 p-3 text-sm text-slate-200"
                    >
                      <CheckCircle className="mt-0.5 h-4 w-4 text-emerald-300" />
                      <span>{benefit}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap gap-3">
                  <div className="flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-sm font-semibold text-indigo-100">
                    <Zap className="h-4 w-4" />
                    Automated generation
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-100">
                    <Timer className="h-4 w-4" />
                    Scheduled launch
                  </div>
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-100">
                    <ShieldCheck className="h-4 w-4" />
                    Pre-generated tokens
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5">
                <div className="text-sm font-semibold text-slate-300">Preview</div>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  {avatarPreviews.slice(0, 2).map((preview, idx) => (
                    <div
                      key={`${preview}-${idx}`}
                      className="relative aspect-[4/3] overflow-hidden rounded-xl border border-white/5 bg-slate-800/50"
                    >
                      <img
                        src={preview}
                        alt={`Avatar preview ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-xs font-semibold uppercase text-white/90 backdrop-blur-sm">
                        Variant {idx === 0 ? 'Alpha' : 'Beta'}
                      </div>
                    </div>
                  ))}
                </div>

                {dropCost && (
                  <div className="mt-6 rounded-2xl border border-white/5 bg-slate-950/80 p-4 shadow-inner shadow-black/30">
                    <div className="text-sm font-semibold text-white">Credit Breakdown</div>
                    <dl className="mt-3 space-y-2 text-sm text-slate-300">
                      <div className="flex items-center justify-between">
                        <dt>Base drop cost</dt>
                        <dd className="font-semibold text-white">
                          {dropCost.baseCost.toLocaleString()} credits
                        </dd>
                      </div>
                      <div className="flex items-center justify-between">
                        <dt>Generation ({dropCost.totalTokens} tokens)</dt>
                        <dd className="font-semibold text-white">
                          {dropCost.totalTokens === 0
                            ? '—'
                            : `${(dropCost.totalTokens * dropCost.generationCostPerToken).toLocaleString()} credits`}
                        </dd>
                      </div>
                      <div className="flex items-center justify-between border-t border-white/5 pt-2 text-base font-bold text-emerald-200">
                        <dt>Total</dt>
                        <dd>{dropCost.totalCost.toLocaleString()} credits</dd>
                      </div>
                    </dl>
                    <p className="mt-2 text-xs text-slate-400">
                      Estimated production time:{' '}
                      {dropCost.estimatedTimeMinutes === 0
                        ? '< 1 minute'
                        : `${dropCost.estimatedTimeMinutes} minute${
                            dropCost.estimatedTimeMinutes === 1 ? '' : 's'
                          }`}
                    </p>
                  </div>
                )}

                <div className="mt-6 flex flex-col gap-3">
                  <button
                    onClick={onProceed}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-fuchsia-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-amber-500/30 transition-all hover:scale-[1.01]"
                  >
                    Launch Drop Creation
                  </button>
                  <button
                    onClick={onDismiss}
                    className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-white/5 transition-colors"
                  >
                    Maybe later
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}


