/**
 * Avatar Listing Form Component
 * Form for creating a new avatar listing
 */

'use client';

import { useState, useEffect } from 'react';
import { Sparkles, Loader, AlertCircle, CheckCircle } from 'lucide-react';
import { AvatarRequest } from '../../services/avatarforge/avatarApiService';

interface AvatarListingFormProps {
  avatars: AvatarRequest[];
  onCreateListing: (avatarId: string, listing: {
    title: string;
    description?: string;
    priceCredits: number;
    sellerHandle?: string;
  }) => Promise<void>;
  creating?: boolean;
}

export function AvatarListingForm({
  avatars,
  onCreateListing,
  creating = false,
}: AvatarListingFormProps) {
  const [selectedAvatarId, setSelectedAvatarId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priceCredits, setPriceCredits] = useState<number>(100);
  const [sellerHandle, setSellerHandle] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const availableAvatars = avatars.filter(a => a.status === 'completed' && a.outputImageUrl);

  useEffect(() => {
    if (availableAvatars.length > 0 && !selectedAvatarId) {
      setSelectedAvatarId(availableAvatars[0].id);
    }
  }, [availableAvatars, selectedAvatarId]);

  const selectedAvatar = availableAvatars.find(a => a.id === selectedAvatarId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!selectedAvatarId) {
      setError('Please select an avatar');
      return;
    }

    if (!title || title.length < 3) {
      setError('Title must be at least 3 characters');
      return;
    }

    if (priceCredits < 10) {
      setError('Minimum price is 10 credits');
      return;
    }

    if (priceCredits > 100000) {
      setError('Maximum price is 100000 credits');
      return;
    }

    try {
      await onCreateListing(selectedAvatarId, {
        title,
        description: description || undefined,
        priceCredits,
        sellerHandle: sellerHandle || undefined,
      });

      setSuccess(true);
      setTitle('');
      setDescription('');
      setPriceCredits(100);
      setSellerHandle('');
      setSelectedAvatarId(availableAvatars[0]?.id || '');

      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err?.message || 'Failed to create listing');
    }
  };

  if (availableAvatars.length === 0) {
    return (
      <div className="p-8 bg-gradient-to-br from-slate-900/80 to-slate-950/80 backdrop-blur-xl border-2 border-slate-700/50 rounded-2xl">
        <div className="text-center">
          <Sparkles className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">No Avatars Available</h3>
          <p className="text-slate-400 mb-4">
            You need to create completed avatars before you can list them for sale.
          </p>
          <a
            href="/avatarforge/create"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-lg text-sm font-bold text-white transition-all"
          >
            <Sparkles className="w-4 h-4" />
            Create Avatar
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gradient-to-br from-slate-900/80 to-slate-950/80 backdrop-blur-xl border-2 border-slate-700/50 rounded-2xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-500/30">
          <Sparkles className="w-5 h-5 text-purple-300" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">List Avatar for Sale</h2>
          <p className="text-sm text-slate-400">Create a marketplace listing for your avatar</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar Selection */}
        <div>
          <label className="block text-sm font-semibold text-slate-300 mb-2">
            Select Avatar
          </label>
          <select
            value={selectedAvatarId}
            onChange={(e) => setSelectedAvatarId(e.target.value)}
            className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            disabled={creating}
          >
            {availableAvatars.map((avatar) => (
              <option key={avatar.id} value={avatar.id}>
                {avatar.stylePrompt.substring(0, 50)}... ({new Date(avatar.createdAt).toLocaleDateString()})
              </option>
            ))}
          </select>
          {selectedAvatar && selectedAvatar.outputImageUrl && (
            <div className="mt-3">
              <img
                src={selectedAvatar.outputImageUrl}
                alt="Selected avatar"
                className="w-32 h-32 object-cover rounded-lg border-2 border-purple-500/30"
              />
            </div>
          )}
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-semibold text-slate-300 mb-2">
            Title <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter listing title..."
            className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            required
            minLength={3}
            maxLength={255}
            disabled={creating}
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-slate-300 mb-2">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your avatar listing..."
            rows={4}
            className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
            maxLength={5000}
            disabled={creating}
          />
        </div>

        {/* Price */}
        <div>
          <label className="block text-sm font-semibold text-slate-300 mb-2">
            Price (Credits) <span className="text-red-400">*</span>
          </label>
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <input
              type="number"
              value={priceCredits}
              onChange={(e) => setPriceCredits(parseInt(e.target.value, 10) || 0)}
              placeholder="100"
              className="flex-1 px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              required
              min={10}
              max={100000}
              disabled={creating}
            />
            <span className="text-sm text-slate-400">credits</span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Minimum: 10 credits • Maximum: 100,000 credits
          </p>
        </div>

        {/* Seller Handle (Optional) */}
        <div>
          <label className="block text-sm font-semibold text-slate-300 mb-2">
            Seller Handle (Optional)
          </label>
          <input
            type="text"
            value={sellerHandle}
            onChange={(e) => setSellerHandle(e.target.value)}
            placeholder="Your display name..."
            className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
            maxLength={255}
            disabled={creating}
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <p className="text-sm text-red-300">{error}</p>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-sm text-emerald-300">Listing created successfully!</p>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={creating}
          className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 rounded-lg text-sm font-bold text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20"
        >
          {creating ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              <span>Creating Listing...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>List Avatar</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}

