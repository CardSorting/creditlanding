/**
 * Order Summary Component
 * Displays order details before final submission (inspired by Shopify)
 */

import { DesignSet } from '../../services/userDesigns';

interface OrderSummaryProps {
  designSet: DesignSet;
  variantType: 'alpha' | 'beta' | 'both';
  quantity: number;
  shippingName: string;
  shippingEmail: string;
  shippingAddressLine1: string;
  shippingAddressLine2?: string;
  shippingCity: string;
  shippingState: string;
  shippingPostalCode: string;
  shippingCountry: string;
  shippingPhone?: string;
  notes?: string;
}

export function OrderSummary({
  designSet,
  variantType,
  quantity,
  shippingName,
  shippingEmail,
  shippingAddressLine1,
  shippingAddressLine2,
  shippingCity,
  shippingState,
  shippingPostalCode,
  shippingCountry,
  shippingPhone,
  notes,
}: OrderSummaryProps) {
  const alphaDesign = designSet.designs.find((d) => d.variant_type === 'alpha');
  const betaDesign = designSet.designs.find((d) => d.variant_type === 'beta');

  const getSetName = () => {
    if (alphaDesign) {
      return alphaDesign.name.replace(' - Alpha', '').replace(' - Beta', '');
    }
    if (betaDesign) {
      return betaDesign.name.replace(' - Alpha', '').replace(' - Beta', '');
    }
    return 'Design Set';
  };

  return (
    <div className="bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl p-6 space-y-6">
      <h3 className="text-lg font-semibold text-white">Order Summary</h3>

      {/* Design Set Preview */}
      <div className="space-y-3">
        <div className="text-sm font-medium text-slate-300">{getSetName()}</div>
        <div className="grid grid-cols-2 gap-3">
          {alphaDesign && (variantType === 'alpha' || variantType === 'both') && (
            <div className="relative aspect-square rounded-lg overflow-hidden border border-white/10">
              <img
                src={alphaDesign.image_data_url}
                alt="Alpha variant"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 left-2 px-2 py-1 bg-indigo-500/20 border border-indigo-400/30 rounded text-xs font-medium text-indigo-300">
                ALPHA
              </div>
            </div>
          )}
          {betaDesign && (variantType === 'beta' || variantType === 'both') && (
            <div className="relative aspect-square rounded-lg overflow-hidden border border-white/10">
              <img
                src={betaDesign.image_data_url}
                alt="Beta variant"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 left-2 px-2 py-1 bg-fuchsia-500/20 border border-fuchsia-400/30 rounded text-xs font-medium text-fuchsia-300">
                BETA
              </div>
            </div>
          )}
        </div>
        <div className="text-sm text-slate-400">
          Variant: <span className="text-slate-300 capitalize">{variantType}</span>
        </div>
        <div className="text-sm text-slate-400">
          Quantity: <span className="text-slate-300">{quantity}</span>
        </div>
      </div>

      {/* Shipping Information */}
      <div className="pt-4 border-t border-white/10">
        <h4 className="text-sm font-semibold text-slate-300 mb-3">Shipping Information</h4>
        <div className="space-y-2 text-sm">
          <div className="text-slate-400">
            <span className="text-slate-300 font-medium">{shippingName}</span>
          </div>
          <div className="text-slate-400">
            <span className="text-slate-300">{shippingEmail}</span>
          </div>
          <div className="text-slate-400">
            <span className="text-slate-300">{shippingAddressLine1}</span>
          </div>
          {shippingAddressLine2 && (
            <div className="text-slate-400">
              <span className="text-slate-300">{shippingAddressLine2}</span>
            </div>
          )}
          <div className="text-slate-400">
            <span className="text-slate-300">
              {shippingCity}, {shippingState} {shippingPostalCode}
            </span>
          </div>
          <div className="text-slate-400">
            <span className="text-slate-300">{shippingCountry}</span>
          </div>
          {shippingPhone && (
            <div className="text-slate-400">
              <span className="text-slate-300">{shippingPhone}</span>
            </div>
          )}
        </div>
      </div>

      {/* Notes */}
      {notes && (
        <div className="pt-4 border-t border-white/10">
          <h4 className="text-sm font-semibold text-slate-300 mb-2">Notes</h4>
          <p className="text-sm text-slate-400">{notes}</p>
        </div>
      )}
    </div>
  );
}

