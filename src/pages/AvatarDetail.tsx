'use client';

/**
 * Single Avatar Detail Page
 * Dynamic route for viewing individual avatar details
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Download, Copy, ExternalLink, CheckCircle, Clock, XCircle, Loader, Share2, Calendar, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getMyAvatars, AvatarRequest } from '../services/avatarforge/avatarApiService';
import { formatDate } from '../utils/dateUtils';
import { getAvatarStyleMetadata } from '../utils/avatarStyleMatcher';
import { OptimizedImage } from '../lib/image';
import { AvatarProvenance } from '../components/gallery/AvatarProvenance';
import { Zap as ZapIcon, Palette, Grid, Sparkles, Brush, Box, PenTool, Star } from 'lucide-react';

const iconMap: Record<string, React.ComponentType<any>> = {
  Zap: ZapIcon,
  Palette,
  Grid,
  Sparkles,
  Brush,
  Box,
  PenTool,
  Star,
};

interface AvatarDetailProps {
  id?: string;
}

export default function AvatarDetail({ id: idProp }: AvatarDetailProps = {}) {
  // Support both Next.js props and React Router params
  const id = idProp || (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('id') : null) || '';
  const router = useRouter();
  const { isAuth } = useAuth();
  const [avatar, setAvatar] = useState<AvatarRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'provenance'>('details');

  useEffect(() => {
    if (!isAuth) {
      router.push('/sign-in');
      return;
    }

    if (!id) {
      setError('Avatar ID is required');
      setLoading(false);
      return;
    }

    const loadAvatar = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch all avatars and find the one with matching ID
        const result = await getMyAvatars({ status: 'all', limit: 1000 });
        const foundAvatar = result.avatars.find(a => a.id === id);
        
        if (foundAvatar) {
          setAvatar(foundAvatar);
          // Use style name for title instead of prompt
          const metadata = getAvatarStyleMetadata(foundAvatar.stylePrompt);
          const title = metadata.hasMetadata && metadata.style 
            ? `Avatar - ${metadata.displayName}`
            : 'Avatar - Custom Style';
          document.title = title;
        } else {
          setError('Avatar not found');
        }
      } catch (err: any) {
        console.error('Failed to load avatar:', err);
        setError(err.message || 'Failed to load avatar');
      } finally {
        setLoading(false);
      }
    };

    loadAvatar();
  }, [id, isAuth, router]);

  const styleMetadata = avatar ? getAvatarStyleMetadata(avatar.stylePrompt) : null;
  const StyleIcon = styleMetadata?.style?.iconName 
    ? (iconMap[styleMetadata.style.iconName] || Sparkles)
    : Sparkles;

  const handleDownload = () => {
    if (!avatar?.outputImageUrl) return;
    
    const link = document.createElement('a');
    link.href = avatar.outputImageUrl;
    link.download = `avatar-${avatar.id}-${Date.now()}.png`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyUrl = async () => {
    if (!avatar?.outputImageUrl) return;
    
    try {
      await navigator.clipboard.writeText(avatar.outputImageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback for older browsers
      const textArea = document.createElement('textarea');
      textArea.value = avatar.outputImageUrl!;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleShare = async () => {
    if (!avatar) return;
    
    const url = window.location.href;
    
    if (navigator.share) {
      try {
        const shareTitle = styleMetadata?.hasMetadata && styleMetadata.style
          ? `Avatar - ${styleMetadata.displayName}`
          : 'Check out this avatar I created!';
        await navigator.share({
          title: shareTitle,
          text: `Check out this ${styleMetadata?.hasMetadata && styleMetadata.style ? styleMetadata.displayName.toLowerCase() : 'custom'} avatar I created!`,
          url: url,
        });
      } catch (err) {
        // User cancelled or error
        handleCopyUrl();
      }
    } else {
      handleCopyUrl();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 font-sans relative overflow-hidden">
        {/* Background Effects */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute inset-0 bg-grid-white bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] opacity-20"></div>
        </div>
        
        {/* Header Skeleton */}
        <header className="border-b border-white/5 bg-slate-950/50 backdrop-blur-xl sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 h-14 sm:h-16 md:h-20 flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-slate-800/50 animate-pulse" />
            <div className="h-6 w-32 rounded bg-slate-800/50 animate-pulse" />
          </div>
        </header>

        {/* Content Skeleton */}
        <main className="relative z-10 max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-6 sm:py-8 md:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12">
            <div className="space-y-4">
              <div className="aspect-square rounded-2xl bg-slate-800/50 animate-pulse" />
              <div className="grid grid-cols-3 gap-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-12 rounded-xl bg-slate-800/50 animate-pulse" />
                ))}
              </div>
            </div>
            <div className="space-y-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 rounded-xl bg-slate-800/50 animate-pulse" />
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !avatar) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="text-center max-w-md px-4">
          <XCircle className="w-16 h-16 mx-auto mb-4 text-red-400" />
          <h1 className="text-2xl font-bold text-white mb-2">Avatar Not Found</h1>
          <p className="text-slate-400 mb-6">{error || 'The avatar you\'re looking for doesn\'t exist.'}</p>
          <Link
            href="/gallery?tab=avatars"
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 rounded-lg transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Gallery
          </Link>
        </div>
      </div>
    );
  }

  const hasOutput = avatar.status === 'completed' && avatar.outputImageUrl;
  const statusConfig = {
    completed: { icon: CheckCircle, color: 'text-emerald-400', label: 'Completed' },
    processing: { icon: Loader, color: 'text-blue-400', label: 'Processing' },
    pending: { icon: Clock, color: 'text-yellow-400', label: 'Pending' },
    failed: { icon: XCircle, color: 'text-red-400', label: 'Failed' },
  };
  const StatusIcon = statusConfig[avatar.status].icon;
  const statusColor = statusConfig[avatar.status].color;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans relative overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute inset-0 bg-grid-white bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] opacity-20"></div>
        <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] bg-purple-600/10 rounded-full blur-[120px] animate-float mix-blend-screen" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[70vw] h-[70vw] bg-pink-600/10 rounded-full blur-[120px] animate-float-delayed mix-blend-screen" />
      </div>

      {/* Header */}
      <header className="border-b border-white/5 bg-slate-950/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 md:px-6 h-14 sm:h-16 md:h-20 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4 min-w-0 flex-1">
            <Link
              href="/gallery?tab=avatars"
              className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-slate-900/50 hover:bg-slate-800/50 active:bg-slate-700/50 border border-white/10 hover:border-purple-500/50 transition-all group touch-manipulation"
              aria-label="Go back"
            >
              <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400 group-hover:text-purple-400 transition-colors" />
            </Link>
            <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
              <div className="relative p-1.5 sm:p-2 md:p-2.5 rounded-lg sm:rounded-xl bg-slate-900/50 shadow-lg overflow-hidden border border-white/10 shrink-0">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-600 to-pink-600 opacity-20"></div>
                <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-purple-400 relative z-10" />
              </div>
              <h1 className="text-base sm:text-lg md:text-xl font-display font-bold tracking-tight text-white truncate">
                Avatar <span className="text-purple-400">Details</span>
              </h1>
            </div>
          </div>
          {hasOutput && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleShare}
                className="p-2 rounded-lg bg-slate-900/50 hover:bg-slate-800/50 border border-white/10 text-slate-400 hover:text-white transition-all"
                title="Share"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                onClick={handleCopyUrl}
                className="p-2 rounded-lg bg-slate-900/50 hover:bg-slate-800/50 border border-white/10 text-slate-400 hover:text-white transition-all"
                title="Copy URL"
              >
                {copied ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-6 sm:py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12">
          {/* Image Section */}
          <div className="space-y-4">
            <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-slate-900 aspect-square w-full shadow-2xl">
              {hasOutput && avatar.outputImageUrl ? (
                <>
                  <OptimizedImage
                    src={avatar.outputImageUrl}
                    alt={styleMetadata?.hasMetadata && styleMetadata.style 
                      ? `${styleMetadata.displayName} avatar` 
                      : 'Generated avatar'}
                    fill={true}
                    className="object-cover"
                    onLoad={() => setImageLoaded(true)}
                  />
                  {imageLoaded && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                  )}
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800/50 via-slate-900/50 to-slate-800/50">
                  <div className="text-center p-6">
                    <StatusIcon className={`w-16 h-16 mx-auto mb-4 ${statusColor} ${avatar.status === 'processing' ? 'animate-spin' : ''}`} />
                    <p className={`text-lg font-medium ${statusColor} mb-2`}>
                      {statusConfig[avatar.status].label}
                    </p>
                    {avatar.status === 'failed' && avatar.errorMessage && (
                      <p className="text-sm text-red-400/80 mt-2 max-w-md mx-auto">
                        {avatar.errorMessage}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Style Badge */}
              {styleMetadata?.hasMetadata && styleMetadata.style && (
                <div className={`absolute top-4 left-4 px-3 py-1.5 rounded-xl text-sm font-bold backdrop-blur-md flex items-center gap-2 ${styleMetadata.displayColor} border border-white/20`}>
                  <StyleIcon className="w-4 h-4 text-white" />
                  <span className="text-white">{styleMetadata.displayName}</span>
                </div>
              )}

              {/* Status Badge */}
              <div className={`absolute top-4 right-4 px-3 py-1.5 rounded-xl text-sm font-bold backdrop-blur-md flex items-center gap-2 ${statusConfig[avatar.status].color.replace('text-', 'bg-').replace('-400', '-500/20')} border ${statusConfig[avatar.status].color.replace('text-', 'border-').replace('-400', '-500/50')}`}>
                <StatusIcon className={`w-4 h-4 ${statusColor} ${avatar.status === 'processing' ? 'animate-spin' : ''}`} />
                <span className={statusColor}>{statusConfig[avatar.status].label}</span>
              </div>
            </div>

            {/* Action Buttons */}
            {hasOutput && (
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={handleDownload}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 rounded-xl transition-all hover:scale-105 active:scale-95"
                >
                  <Download className="w-5 h-5" />
                  <span className="text-sm font-medium">Download</span>
                </button>
                <button
                  onClick={handleCopyUrl}
                  className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-900/50 hover:bg-slate-800/50 border border-white/10 text-slate-300 rounded-xl transition-all hover:scale-105 active:scale-95"
                >
                  {copied ? <CheckCircle className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
                  <span className="text-sm font-medium">{copied ? 'Copied!' : 'Copy URL'}</span>
                </button>
                {avatar.outputImageUrl && (
                  <a
                    href={avatar.outputImageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-900/50 hover:bg-slate-800/50 border border-white/10 text-slate-300 rounded-xl transition-all hover:scale-105 active:scale-95"
                  >
                    <ExternalLink className="w-5 h-5" />
                    <span className="text-sm font-medium">Open</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Details Section with Tabs */}
          <div className="space-y-6">
            {/* Tabs */}
            <div className="border-b border-white/10">
              <div className="flex gap-4">
                {(['details', 'provenance'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-3 px-2 text-sm font-semibold capitalize transition-colors ${
                      activeTab === tab
                        ? 'text-purple-300 border-b-2 border-purple-400'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            <div className="min-h-[400px]">
              {activeTab === 'details' && (
                <div className="space-y-6">
                  {/* Style Info - Hero Section */}
                  {styleMetadata?.hasMetadata && styleMetadata.style && (
                    <div className={`p-6 sm:p-8 bg-gradient-to-br ${styleMetadata.displayColor} bg-opacity-10 backdrop-blur-xl border border-white/10 rounded-xl relative overflow-hidden`}>
                      <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-50"></div>
                      <div className="relative z-10">
                        <div className="flex items-center gap-4 mb-4">
                          <div className={`p-3 rounded-xl ${styleMetadata.displayColor} shadow-lg`}>
                            <StyleIcon className="w-8 h-8 text-white" />
                          </div>
                          <div>
                            <h2 className="text-2xl font-bold text-white mb-1">{styleMetadata.displayName}</h2>
                            <p className="text-sm text-slate-300">{styleMetadata.style.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <span className="px-2 py-1 bg-white/5 rounded-md">Art Style</span>
                          <span className="px-2 py-1 bg-white/5 rounded-md font-mono">{styleMetadata.style.id}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Custom Style Info - Only show if no metadata */}
                  {!styleMetadata?.hasMetadata && (
                    <div className="p-4 sm:p-6 bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-xl bg-purple-500/20 border border-purple-500/30">
                          <Sparkles className="w-6 h-6 text-purple-400" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-white mb-1">Custom Style</h3>
                          <p className="text-sm text-slate-400">
                            This avatar was created with a unique artistic style.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Technical Details - Minimal, no prompt */}
                  <div className="p-4 sm:p-6 bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl">
                    <h3 className="text-sm font-semibold text-slate-400 mb-4 uppercase tracking-wide">Technical Details</h3>
                    <div className="space-y-3">
                      {styleMetadata?.hasMetadata && styleMetadata.style && (
                        <div className="flex items-center justify-between py-2 border-b border-white/5">
                          <span className="text-sm text-slate-400">Art Style</span>
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${styleMetadata.displayColor}`} />
                            <span className="text-sm text-white font-medium">{styleMetadata.displayName}</span>
                          </div>
                        </div>
                      )}
                      <div className="flex items-center justify-between py-2 border-b border-white/5">
                        <span className="text-sm text-slate-400">Generation Method</span>
                        <span className="text-sm text-white font-medium">AI-Powered</span>
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <span className="text-sm text-slate-400">Format</span>
                        <span className="text-sm text-white font-medium">High Resolution</span>
                      </div>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="p-4 sm:p-6 bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl">
                    <h3 className="text-sm font-semibold text-slate-400 mb-4 uppercase tracking-wide">Details</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-slate-400">
                          <Calendar className="w-4 h-4" />
                          <span className="text-sm">Created</span>
                        </div>
                        <time dateTime={avatar.createdAt} className="text-white text-sm font-medium">
                          {formatDate(avatar.createdAt)}
                        </time>
                      </div>
                      {avatar.processingTimeMs && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400 text-sm">Processing Time</span>
                          <span className="text-white text-sm font-mono">
                            {avatar.processingTimeMs < 1000 
                              ? `${avatar.processingTimeMs}ms` 
                              : `${(avatar.processingTimeMs / 1000).toFixed(1)}s`}
                          </span>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 text-sm">Status</span>
                        <div className="flex items-center gap-2">
                          <StatusIcon className={`w-4 h-4 ${statusColor} ${avatar.status === 'processing' ? 'animate-spin' : ''}`} />
                          <span className={`text-sm font-medium ${statusColor}`}>
                            {statusConfig[avatar.status].label}
                          </span>
                        </div>
                      </div>
                      {avatar.updatedAt !== avatar.createdAt && (
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400 text-sm">Last Updated</span>
                          <time dateTime={avatar.updatedAt} className="text-white text-sm">
                            {formatDate(avatar.updatedAt)}
                          </time>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Error Message */}
                  {avatar.status === 'failed' && avatar.errorMessage && (
                    <div className="p-4 sm:p-6 bg-red-500/5 border border-red-500/20 rounded-xl">
                      <div className="flex items-start gap-3">
                        <XCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                        <div>
                          <h3 className="text-sm font-semibold text-red-300 mb-1">Error</h3>
                          <p className="text-sm text-red-400/80">{avatar.errorMessage}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'provenance' && (
                <AvatarProvenance avatar={avatar} />
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

