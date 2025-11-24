/**
 * Design set card component - Groups alpha and beta variants together
 */

'use client';

import { useRouter } from 'next/navigation';
import { Layers, ShoppingCart } from 'lucide-react';
import { DesignSet } from '../../services/userDesigns';
import { DesignCard } from './DesignCard';
import { getLatestDate } from '../../utils/dateUtils';
import { AddToCartButton } from '../cart/AddToCartButton';

interface DesignSetCardProps {
  set: DesignSet;
  index: number;
  onDelete: (designId: string) => void;
  deletingIds: Set<string>;
}

export const DesignSetCard = ({
  set,
  index,
  onDelete,
  deletingIds
}: DesignSetCardProps) => {
  const router = useRouter();
  const alphaDesign = set.designs.find(d => d.variant_type === 'alpha');
  const betaDesign = set.designs.find(d => d.variant_type === 'beta');
  
  const getSetName = () => {
    if (alphaDesign) {
      return alphaDesign.name.replace(' - Alpha', '').replace(' - Beta', '');
    }
    if (betaDesign) {
      return betaDesign.name.replace(' - Alpha', '').replace(' - Beta', '');
    }
    return 'Design Set';
  };

  const getSetDate = () => {
    const dates = set.designs.map(d => d.created_at);
    return getLatestDate(dates);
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
            <div className="p-1.5 sm:p-2 bg-gradient-to-r from-indigo-500/20 to-fuchsia-500/20 rounded-lg border border-indigo-500/30 shrink-0">
              <Layers className="w-3 h-3 sm:w-4 sm:h-4 text-indigo-300" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm sm:text-base md:text-lg font-display font-bold text-white truncate">
                {getSetName()}
              </h3>
              <p className="text-[10px] sm:text-xs text-slate-400">
                {getSetDate()}
              </p>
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
            <div className="flex items-center gap-1.5 sm:gap-2">
              <AddToCartButton
                request={{
                  type: 'design_set',
                  designSetId: set.setId,
                  quantity: 1,
                  variantType: alphaDesign && betaDesign ? 'both' : alphaDesign ? 'alpha' : 'beta',
                  metadata: {
                    name: getSetName(),
                    imageUrl: alphaDesign?.image_data_url || betaDesign?.image_data_url,
                  },
                }}
                variant="ghost"
                size="sm"
                className="px-2.5 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-xs"
                showIcon={false}
              />
              <button
                onClick={() => router.push(`/order/${set.setId}`)}
                className="px-2.5 sm:px-3 py-1 sm:py-1.5 bg-indigo-500/10 hover:bg-indigo-500/20 active:bg-indigo-500/30 border border-indigo-500/30 rounded-lg sm:rounded-xl text-indigo-300 hover:text-indigo-200 font-medium text-[10px] sm:text-xs transition-all flex items-center gap-1.5 sm:gap-2 shrink-0 touch-manipulation"
                title="Order Decal"
              >
                <ShoppingCart className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span className="hidden sm:inline">Order</span>
              </button>
            </div>
          </div>
        </div>

        {/* Set Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {alphaDesign && (
            <DesignCard
              design={alphaDesign}
              index={index * 2}
              onDelete={() => onDelete(alphaDesign.id)}
              isDeleting={deletingIds.has(alphaDesign.id)}
              isInSet={true}
            />
          )}
          {betaDesign && (
            <DesignCard
              design={betaDesign}
              index={index * 2 + 1}
              onDelete={() => onDelete(betaDesign.id)}
              isDeleting={deletingIds.has(betaDesign.id)}
              isInSet={true}
            />
          )}
        </div>
      </div>
    </div>
  );
};

