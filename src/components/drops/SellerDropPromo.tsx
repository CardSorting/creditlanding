'use client';

import Link from 'next/link';
import { Zap, Share2, ExternalLink } from 'lucide-react';
import { useState } from 'react';

interface SellerDropPromoProps {
  sellerId: string;
  sellerHandle?: string;
  dropCount: number;
  liveDropCount: number;
}

/**
 * Promotional component for sellers to showcase their drops page
 * Can be embedded in seller dashboard or shared
 */
export function SellerDropPromo({ sellerId, sellerHandle, dropCount, liveDropCount }: SellerDropPromoProps) {
  const [copied, setCopied] = useState(false);
  const dropsUrl = `${window.location.origin}/drops/seller/${sellerId}`;

  const copyLink = async () => {
    await navigator.clipboard.writeText(dropsUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${sellerHandle || 'My'} Limited Drops`,
          text: `Check out exclusive limited drops from ${sellerHandle || 'me'}`,
          url: dropsUrl,
        });
      } catch (err) {
        // User cancelled
      }
    } else {
      copyLink();
    }
  };

  if (dropCount === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl bg-gradient-to-br from-amber-500/10 via-fuchsia-500/10 to-indigo-500/10 border border-amber-400/20 p-6 backdrop-blur-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="h-5 w-5 text-amber-400" />
            <h3 className="text-lg font-bold text-white">Your Drop Collection</h3>
          </div>
          <p className="text-sm text-slate-300 mb-4">
            Share your exclusive drops page with fans and followers. Promote your limited releases in one place.
          </p>
          <div className="flex flex-wrap gap-4 mb-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-amber-300">{liveDropCount}</span>
              <span className="text-sm text-slate-400">Live</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-indigo-300">{dropCount}</span>
              <span className="text-sm text-slate-400">Total Drops</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/drops/seller/${sellerId}`}
              target="_blank"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-fuchsia-500 px-4 py-2 text-sm font-bold text-white hover:from-amber-600 hover:to-fuchsia-600 transition-all shadow-lg shadow-amber-500/30"
            >
              View Drops Page
              <ExternalLink className="h-4 w-4" />
            </Link>
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/20 hover:bg-white/20 transition-all"
            >
              <Share2 className="h-4 w-4" />
              Share
            </button>
            <button
              onClick={copyLink}
              className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 ring-1 ring-white/10 hover:bg-white/10 transition-all"
            >
              {copied ? 'Copied!' : 'Copy Link'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

