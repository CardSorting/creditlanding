/**
 * Purchased design set card component - Shows seller information
 */

'use client';

import { ShoppingBag, User } from 'lucide-react';
import { PurchasedDesignSet } from '../../services/userDesigns';
import { DesignCard } from './DesignCard';
import { formatDate } from '../../utils/dateUtils';

interface PurchasedDesignSetCardProps {
  set: PurchasedDesignSet;
  index: number;
}

export const PurchasedDesignSetCard = ({
  set,
  index,
}: PurchasedDesignSetCardProps) => {
  const alphaDesign = set.designs.find(d => d.variant_type === 'alpha');
  const betaDesign = set.designs.find(d => d.variant_type === 'beta');
  
  const getSetName = () => {
    if (alphaDesign) {
      return alphaDesign.name.replace(' - Alpha', '').replace(' - Beta', '');
    }
    if (betaDesign) {
      return betaDesign.name.replace(' - Alpha', '').replace(' - Beta', '');
    }
    return set.purchaseInfo.listingTitle || 'Design Set';
  };

  return (
    <div 
      className="group/set animate-materialize"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {/* Set Container */}
      <div className="relative bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-5 overflow-hidden hover:border-indigo-500/30 transition-colors">
        {/* Set Header */}
        <div className="mb-3 sm:mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <div className="p-1.5 sm:p-2 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 rounded-lg border border-emerald-500/30 shrink-0">
              <ShoppingBag className="w-3 h-3 sm:w-4 sm:h-4 text-emerald-300" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm sm:text-base md:text-lg font-display font-bold text-white truncate">
                {getSetName()}
              </h3>
              <div className="flex items-center gap-2 text-[10px] sm:text-xs text-slate-400">
                <span>Purchased {formatDate(set.purchaseInfo.purchasedAt)}</span>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  <span className="truncate">
                    {set.purchaseInfo.sellerHandle || set.purchaseInfo.sellerId.slice(0, 8)}
                  </span>
                </div>
                <span>•</span>
                <span className="text-emerald-300">{set.purchaseInfo.creditsSpent} credits</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {alphaDesign && (
              <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-indigo-500/20 border border-indigo-400/30 text-[10px] sm:text-xs font-medium text-indigo-300 whitespace-nowrap">
                ALPHA
              </span>
            )}
            {betaDesign && (
              <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md bg-fuchsia-500/20 border border-fuchsia-400/30 text-[10px] sm:text-xs font-medium text-fuchsia-300 whitespace-nowrap">
                BETA
              </span>
            )}
          </div>
        </div>

        {/* Set Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {alphaDesign && (
            <DesignCard
              design={alphaDesign}
              index={index * 2}
              onDelete={() => {}}
              isDeleting={false}
              isInSet={true}
              isPurchased={true}
            />
          )}
          {betaDesign && (
            <DesignCard
              design={betaDesign}
              index={index * 2 + 1}
              onDelete={() => {}}
              isDeleting={false}
              isInSet={true}
              isPurchased={true}
            />
          )}
        </div>
      </div>
    </div>
  );
};

