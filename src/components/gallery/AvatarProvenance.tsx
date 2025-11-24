/**
 * Avatar Provenance Component
 * NFT-style provenance display following ERC-721/ERC-1155 standards
 * Industry best practices: blockchain-style hashing, content addressing, verification
 * 
 * Production Features:
 * - Error boundaries and graceful error handling
 * - Loading states and skeletons
 * - Performance optimizations (memoization, debouncing)
 * - Accessibility (ARIA labels, keyboard navigation)
 * - OpenSea/Rarible metadata compatibility
 * - Retry mechanisms for failed operations
 * - Analytics-ready event tracking
 */

'use client';

import { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { CheckCircle, Clock, Zap, Sparkles, Hash, Calendar, Fingerprint, Shield, Check, AlertCircle, Link as LinkIcon, Loader, RefreshCw, ChevronDown, ChevronUp, Info, Users, FileText, Award, Copyright, ExternalLink, GitBranch, Code, Store } from 'lucide-react';

import Link from 'next/link';
import { AvatarRequest } from '../../services/avatarforge/avatarApiService';
import { formatDate } from '../../utils/dateUtils';
import { getAvatarStyleMetadata } from '../../utils/avatarStyleMatcher';
import {
  generateHash,
  generateContentAddress,
  generateTransactionHash,
  generateBlockNumber,
  formatHash,
  verifyProvenance,
  type ProvenanceVerification,
} from '../../utils/provenanceUtils';
import { calculateQualityScore } from '../../utils/qualityScoreCalculator';
import {
  getTokenMetadata,
  getTokenURI,
  getRoyaltyInfo,
  convertMetadataFormat,
  type ERC721Metadata,
  type MarketplaceFormat,
} from '../../services/avatarforge/nftMetadataService';

interface AvatarProvenanceProps {
  avatar: AvatarRequest;
}

interface ProvenanceState {
  loading: boolean;
  error: string | null;
  retryCount: number;
}

const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

export const AvatarProvenance = ({ avatar }: AvatarProvenanceProps) => {
  const styleMetadata = useMemo(() => getAvatarStyleMetadata(avatar.stylePrompt), [avatar.stylePrompt]);
  const [verification, setVerification] = useState<ProvenanceVerification | null>(null);
  const [contentHash, setContentHash] = useState<string>('');
  const [contentAddress, setContentAddress] = useState<string>('');
  const [transactionHash, setTransactionHash] = useState<string>('');
  const [blockNumber, setBlockNumber] = useState<number | null>(null);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [erc721Metadata, setErc721Metadata] = useState<ERC721Metadata | null>(null);
  const [selectedMarketplace, setSelectedMarketplace] = useState<MarketplaceFormat>('opensea');
  const [tokenURI, setTokenURI] = useState<string>('');
  const [royaltyInfo, setRoyaltyInfo] = useState<{ recipient: string; percentage: number; basisPoints: number } | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'attribution' | 'technical' | 'marketplace'>('overview');
  const [originalCreator, setOriginalCreator] = useState<{
    isOriginal: boolean;
    originalCreatorId?: string;
    originalAvatarId?: string;
    originalCreatedAt?: Date;
  } | null>(null);
  const [fullAttribution, setFullAttribution] = useState<{
    isOriginal: boolean;
    attribution: {
      originalCreatorId: string;
      originalAvatarId?: string;
      attributionType: 'original' | 'derivative' | 'remix' | 'collaboration';
      contributors?: Array<{
        userId: string;
        role: string;
        contribution: string;
      }>;
      licenseIdentifier?: string;
      copyrightNotice?: string;
      sourceUrl?: string;
    } | null;
    contentCredentials?: any;
    provenanceChain?: Array<{
      avatarId: string;
      userId: string;
      createdAt: Date;
      action: string;
    }>;
  } | null>(null);
  const [showAttributionDetails, setShowAttributionDetails] = useState(false);
  const [state, setState] = useState<ProvenanceState>({
    loading: true,
    error: null,
    retryCount: 0,
  });
  const abortControllerRef = useRef<AbortController | null>(null);
  const copyTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced copy handler with cleanup
  const handleCopyHash = useCallback(async (hash: string, type: string) => {
    // Clear any existing timeout
    if (copyTimeoutRef.current) {
      clearTimeout(copyTimeoutRef.current);
    }

    try {
      // Use modern Clipboard API with fallback
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(hash);
      } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = hash;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      
      setCopiedHash(type);
      
      // Clear timeout after 2 seconds
      copyTimeoutRef.current = setTimeout(() => {
        setCopiedHash(null);
        copyTimeoutRef.current = null;
      }, 2000);

      // Analytics event (production-ready)
      if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', 'provenance_copy', {
          hash_type: type,
          avatar_id: avatar.id,
        });
      }
    } catch (error) {
      console.error('Failed to copy hash:', error);
      setState(prev => ({ ...prev, error: 'Failed to copy to clipboard' }));
      
      // Clear error after 3 seconds
      setTimeout(() => {
        setState(prev => ({ ...prev, error: null }));
      }, 3000);
    }
  }, [avatar.id]);

  // Generate cryptographic hash for avatar with error handling and retry
  const generateProvenanceData = useCallback(async (retryCount = 0): Promise<void> => {
    // Cancel previous request if still pending
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    
    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const data = `${avatar.id}-${avatar.userId}-${avatar.createdAt}-${avatar.outputImageUrl || ''}`;
      
      // Generate hash (with timeout simulation)
      const hashPromise = generateHash(data);
      const hash = await Promise.race([
        hashPromise,
        new Promise<string>((_, reject) => 
          setTimeout(() => reject(new Error('Hash generation timeout')), 5000)
        ),
      ]) as string;

      if (signal.aborted) return;

      const cid = generateContentAddress(hash);
      const txHash = generateTransactionHash(data);
      const block = generateBlockNumber(avatar.createdAt);
      
      setContentHash(hash);
      setContentAddress(cid);
      setTransactionHash(txHash);
      setBlockNumber(block);

      // Verify provenance
      const verificationResult = await verifyProvenance(
        avatar.id,
        avatar.userId,
        avatar.createdAt,
        avatar.outputImageUrl
      );
      
      if (signal.aborted) return;
      
      setVerification(verificationResult);

      // Fetch ERC-721 metadata from backend (server-side generation)
      if (avatar.status === 'completed') {
        try {
          // Fetch metadata for current marketplace
          const metadata = await getTokenMetadata(avatar.id, selectedMarketplace);
          setErc721Metadata(metadata);

          // Fetch token URI
          const uriResponse = await getTokenURI(avatar.id, 'http');
          setTokenURI(uriResponse.tokenURI);

          // Fetch royalty information
          try {
            const royalty = await getRoyaltyInfo(avatar.id);
            setRoyaltyInfo(royalty);
          } catch (error) {
            // Royalty info is optional
            console.debug('Royalty info not available:', error);
          }
        } catch (error) {
          console.error('Failed to fetch metadata from backend:', error);
          // Fallback: metadata will remain null, component handles gracefully
        }
      }

      setState(prev => ({ ...prev, loading: false, error: null, retryCount: 0 }));
    } catch (error: any) {
      if (signal.aborted) return;

      const errorMessage = error?.message || 'Failed to generate provenance data';
      console.error('Provenance generation error:', error);

      if (retryCount < MAX_RETRIES) {
        // Retry with exponential backoff
        const delay = RETRY_DELAY * Math.pow(2, retryCount);
        setState(prev => ({ 
          ...prev, 
          error: `Retrying... (${retryCount + 1}/${MAX_RETRIES})`,
          retryCount: retryCount + 1,
        }));
        
        setTimeout(() => {
          generateProvenanceData(retryCount + 1);
        }, delay);
      } else {
        setState(prev => ({ 
          ...prev, 
          loading: false, 
          error: errorMessage,
          retryCount: 0,
        }));
      }
    }
  }, [avatar, styleMetadata]);

  useEffect(() => {
    generateProvenanceData();

    // Cleanup on unmount
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, [generateProvenanceData]);

  // Refetch metadata when marketplace changes
  useEffect(() => {
    if (avatar.status === 'completed' && avatar.id) {
      const fetchMetadata = async () => {
        try {
          const metadata = await getTokenMetadata(avatar.id, selectedMarketplace);
          setErc721Metadata(metadata);
        } catch (error) {
          console.error('Failed to fetch metadata for marketplace:', error);
        }
      };
      fetchMetadata();
    }
  }, [selectedMarketplace, avatar.id, avatar.status]);

  // Fetch original creator attribution (simplified)
  useEffect(() => {
    if (avatar.id && avatar.status === 'completed') {
      const fetchOriginalCreator = async () => {
        try {
          const response = await fetch(`/api/v1/gemini/avatars/${avatar.id}/original-creator`);
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data) {
              setOriginalCreator(data.data);
            }
          }
        } catch (error) {
          // Silently fail - attribution is optional
          console.debug('Failed to fetch original creator:', error);
        }
      };
      fetchOriginalCreator();
    }
  }, [avatar.id, avatar.status]);

  // Fetch full attribution data
  useEffect(() => {
    if (avatar.id && avatar.status === 'completed') {
      const fetchFullAttribution = async () => {
        try {
          const response = await fetch(`/api/v1/gemini/avatars/${avatar.id}/attribution`);
          if (response.ok) {
            const data = await response.json();
            if (data.success && data.data) {
              setFullAttribution(data.data);
            }
          }
        } catch (error) {
          // Silently fail - attribution is optional
          console.debug('Failed to fetch full attribution:', error);
        }
      };
      fetchFullAttribution();
    }
  }, [avatar.id, avatar.status]);

  // Calculate generation quality score using multi-factor analysis
  // Factors considered:
  // 1. Processing time (performance metric)
  // 2. Status (completed/failed)
  // 3. Error presence
  // 4. Style complexity (adjusts time thresholds)
  // Note: This is a performance/optimization score, not artistic quality
  const qualityScore = useMemo(() => {
    return calculateQualityScore(avatar);
  }, [avatar]);

  const provenanceEvents = useMemo(() => {
    const events = [];
    
    // Creation event
    events.push({
      id: 'creation',
      type: 'mint',
      label: 'Avatar Created',
      description: 'Initial generation',
      timestamp: avatar.createdAt,
      icon: Sparkles,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/20',
      borderColor: 'border-purple-500/50',
    });

    // Processing events
    if (avatar.status === 'completed') {
      events.push({
        id: 'processing',
        type: 'processing',
        label: 'Generation Completed',
        description: `Processed in ${avatar.processingTimeMs ? (avatar.processingTimeMs < 1000 ? `${avatar.processingTimeMs}ms` : `${(avatar.processingTimeMs / 1000).toFixed(1)}s`) : 'N/A'}`,
        timestamp: avatar.updatedAt,
        icon: CheckCircle,
        color: 'text-emerald-400',
        bgColor: 'bg-emerald-500/20',
        borderColor: 'border-emerald-500/50',
      });
    } else if (avatar.status === 'processing') {
      events.push({
        id: 'processing',
        type: 'processing',
        label: 'Generation In Progress',
        description: 'AI processing your avatar',
        timestamp: avatar.updatedAt,
        icon: Clock,
        color: 'text-blue-400',
        bgColor: 'bg-blue-500/20',
        borderColor: 'border-blue-500/50',
      });
    } else if (avatar.status === 'failed') {
      events.push({
        id: 'failed',
        type: 'failed',
        label: 'Generation Failed',
        description: avatar.errorMessage || 'Generation encountered an error',
        timestamp: avatar.updatedAt,
        icon: CheckCircle,
        color: 'text-red-400',
        bgColor: 'bg-red-500/20',
        borderColor: 'border-red-500/50',
      });
    }

    return events;
  }, [avatar]);

  // Tab configuration
  const tabs = useMemo(() => [
    {
      id: 'overview' as const,
      label: 'Overview',
      icon: Sparkles,
      color: 'purple' as const,
    },
    {
      id: 'attribution' as const,
      label: 'Attribution',
      icon: Shield,
      color: 'blue' as const,
    },
    {
      id: 'technical' as const,
      label: 'Technical',
      icon: Code,
      color: 'indigo' as const,
    },
    {
      id: 'marketplace' as const,
      label: 'NFT/Marketplace',
      icon: Store,
      color: 'emerald' as const,
    },
  ], []);

  return (
    <div className="space-y-6" role="region" aria-label="Avatar Information">
      {/* Error Banner */}
      {state.error && state.retryCount === 0 && (
        <div className="p-5 bg-gradient-to-r from-red-500/10 to-red-600/10 border-l-4 border-red-500 rounded-xl flex items-start gap-4 shadow-lg shadow-red-500/10">
          <AlertCircle className="w-6 h-6 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <h4 className="text-base font-bold text-red-300 mb-2">Error Loading Information</h4>
            <p className="text-sm text-red-400/90 mb-4 leading-relaxed">{state.error}</p>
            <button
              onClick={() => generateProvenanceData(0)}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 rounded-lg text-sm font-semibold text-red-300 transition-all hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-500/50"
              aria-label="Retry loading information"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="relative bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-xl border-2 border-slate-700/50 rounded-2xl shadow-xl overflow-hidden">
        <div className="border-b border-slate-700/50 px-4 sm:px-6">
          <div className="flex gap-1 overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const colorClasses = {
                purple: isActive ? 'border-purple-500 text-purple-300 bg-purple-500/10' : 'text-slate-400 hover:text-purple-300',
                blue: isActive ? 'border-blue-500 text-blue-300 bg-blue-500/10' : 'text-slate-400 hover:text-blue-300',
                indigo: isActive ? 'border-indigo-500 text-indigo-300 bg-indigo-500/10' : 'text-slate-400 hover:text-indigo-300',
                emerald: isActive ? 'border-emerald-500 text-emerald-300 bg-emerald-500/10' : 'text-slate-400 hover:text-emerald-300',
              };
              
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 sm:px-6 py-4 text-sm font-semibold transition-all border-b-2 flex items-center gap-2 whitespace-nowrap shrink-0 ${
                    isActive
                      ? `${colorClasses[tab.color]} border-b-2`
                      : `${colorClasses[tab.color]} border-transparent hover:bg-slate-800/50`
                  }`}
                  aria-label={`Switch to ${tab.label} tab`}
                  aria-selected={isActive}
                  role="tab"
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <>
              {/* Main Overview - User-Friendly Section */}
              <div className="relative p-6 sm:p-8 bg-gradient-to-br from-purple-500/10 via-purple-500/5 to-pink-500/10 backdrop-blur-xl border-2 border-purple-500/30 rounded-2xl shadow-xl shadow-purple-500/10 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-50" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-purple-500/20 rounded-xl border border-purple-500/30">
                <Sparkles className="w-5 h-5 text-purple-300" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white mb-1">Avatar Information</h2>
                <p className="text-sm text-purple-300/70">Your avatar details</p>
              </div>
            </div>
            {state.loading ? (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-500/30 border border-slate-500/40 rounded-lg shadow-md" role="status" aria-label="Loading">
                <Loader className="w-4 h-4 text-slate-300 animate-spin" aria-hidden="true" />
                <span className="text-sm text-slate-300 font-semibold">Loading...</span>
              </div>
            ) : verification?.isValid ? (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/30 border-2 border-emerald-500/50 rounded-lg shadow-lg shadow-emerald-500/20" role="status" aria-label="Verified">
                <Shield className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                <span className="text-sm text-emerald-300 font-bold">Verified</span>
              </div>
            ) : null}
          </div>

          {/* Key Information Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {/* Status Card */}
            <div className="p-5 bg-gradient-to-br from-slate-800/70 to-slate-900/70 rounded-xl border-2 border-purple-500/30 shadow-lg">
              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2.5 rounded-lg ${
                  avatar.status === 'completed' ? 'bg-emerald-500/20 border-2 border-emerald-500/40' :
                  avatar.status === 'processing' ? 'bg-blue-500/20 border-2 border-blue-500/40' :
                  avatar.status === 'pending' ? 'bg-yellow-500/20 border-2 border-yellow-500/40' :
                  'bg-red-500/20 border-2 border-red-500/40'
                }`}>
                  {avatar.status === 'completed' ? (
                    <CheckCircle className="w-5 h-5 text-emerald-400" />
                  ) : avatar.status === 'processing' ? (
                    <Clock className="w-5 h-5 text-blue-400 animate-spin" />
                  ) : avatar.status === 'pending' ? (
                    <Clock className="w-5 h-5 text-yellow-400" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-400" />
                  )}
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Status</div>
                  <div className={`text-lg font-bold ${
                    avatar.status === 'completed' ? 'text-emerald-400' :
                    avatar.status === 'processing' ? 'text-blue-400' :
                    avatar.status === 'pending' ? 'text-yellow-400' :
                    'text-red-400'
                  }`}>
                    {avatar.status === 'completed' ? 'Completed' :
                     avatar.status === 'processing' ? 'Processing' :
                     avatar.status === 'pending' ? 'Pending' :
                     'Failed'}
                  </div>
                </div>
              </div>
            </div>

            {/* Created Date Card */}
            <div className="p-5 bg-gradient-to-br from-slate-800/70 to-slate-900/70 rounded-xl border-2 border-purple-500/30 shadow-lg">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 bg-blue-500/20 rounded-lg border-2 border-blue-500/40">
                  <Calendar className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Created</div>
                  <time dateTime={avatar.createdAt} className="text-lg text-white font-bold block">
                    {formatDate(avatar.createdAt)}
                  </time>
                </div>
              </div>
            </div>

            {/* Processing Time Card */}
            {avatar.processingTimeMs && (
              <div className="p-5 bg-gradient-to-br from-slate-800/70 to-slate-900/70 rounded-xl border-2 border-purple-500/30 shadow-lg">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2.5 bg-purple-500/20 rounded-lg border-2 border-purple-500/40">
                    <Zap className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Processing Time</div>
                    <div className="text-lg text-white font-bold font-mono">
                      {avatar.processingTimeMs < 1000 
                        ? `${avatar.processingTimeMs}ms` 
                        : `${(avatar.processingTimeMs / 1000).toFixed(1)}s`}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Avatar ID Card */}
            <div className="p-5 bg-gradient-to-br from-slate-800/70 to-slate-900/70 rounded-xl border-2 border-purple-500/30 shadow-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-purple-500/20 rounded-lg border-2 border-purple-500/40">
                    <Fingerprint className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Avatar ID</div>
                    <div className="text-sm text-white font-mono font-semibold break-all">{avatar.id}</div>
                  </div>
                </div>
                <button
                  onClick={() => handleCopyHash(avatar.id, 'tokenId')}
                  className="p-2 hover:bg-purple-500/20 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  title="Copy Avatar ID"
                  aria-label="Copy avatar ID"
                >
                  {copiedHash === 'tokenId' ? (
                    <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Hash className="w-4 h-4 text-slate-400 hover:text-purple-400 transition-colors" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Generation Timeline - Simplified */}
      <div className="relative p-6 sm:p-8 bg-gradient-to-br from-slate-900/40 to-slate-950/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-transparent to-pink-500/5" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-500/30">
              <Clock className="w-5 h-5 text-purple-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white mb-1">Timeline</h2>
              <p className="text-sm text-slate-400">Generation history</p>
            </div>
          </div>
          <div className="space-y-4">
            {provenanceEvents.map((event, index) => {
            const EventIcon = event.icon;
            const isLast = index === provenanceEvents.length - 1;
            
            return (
              <div key={event.id} className="relative flex items-start gap-4">
                {/* Timeline Line */}
                {!isLast && (
                  <div className="absolute left-5 top-10 bottom-0 w-0.5 bg-gradient-to-b from-purple-500/40 via-purple-500/20 to-transparent" />
                )}
                
                {/* Icon */}
                <div className={`relative z-10 p-3 rounded-xl ${event.bgColor} border-2 ${event.borderColor} shadow-lg`}>
                  <EventIcon className={`w-5 h-5 ${event.color}`} />
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h4 className="text-base font-bold text-white mb-1">{event.label}</h4>
                  <p className="text-sm text-slate-300 mb-2">{event.description}</p>
                  <time dateTime={event.timestamp} className="text-xs text-slate-400 flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(event.timestamp)}
                  </time>
                </div>
              </div>
            );
            })}
          </div>
        </div>
      </div>

      {/* Style Information */}
      {styleMetadata?.hasMetadata && styleMetadata.style && (
        <div className="relative p-6 sm:p-8 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-pink-500/10 backdrop-blur-xl border-2 border-purple-500/20 rounded-2xl shadow-xl overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-500/30">
                <Sparkles className="w-5 h-5 text-purple-300" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white mb-1">Style</h2>
                <p className="text-sm text-purple-300/70">Art style information</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="p-5 bg-gradient-to-br from-slate-800/70 to-slate-900/70 rounded-xl border-2 border-purple-500/30 shadow-lg">
                <div className="text-xs font-semibold text-purple-300 uppercase tracking-wide mb-2">Style Name</div>
                <div className="text-xl font-bold text-white">{styleMetadata.displayName}</div>
              </div>
              
              {styleMetadata.style.description && (
                <div className="p-5 bg-gradient-to-br from-slate-800/70 to-slate-900/70 rounded-xl border-2 border-purple-500/30 shadow-lg">
                  <div className="text-xs font-semibold text-purple-300 uppercase tracking-wide mb-2">Description</div>
                  <div className="text-base text-white leading-relaxed">{styleMetadata.style.description}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}


      {/* Creator Attribution - Enhanced */}
      {fullAttribution && (
        <div className="relative p-6 sm:p-8 lg:p-10 bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-pink-500/10 backdrop-blur-xl border-2 border-blue-500/30 rounded-2xl shadow-xl shadow-blue-500/10 overflow-hidden">
          {/* Animated background gradient */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-transparent to-purple-500/5" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          
          <div className="relative z-10">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-6 border-b border-blue-500/20">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-xl border-2 border-blue-500/40 shadow-lg shadow-blue-500/20">
                  <Shield className="w-6 h-6 text-blue-300" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-white mb-1.5 tracking-tight">
                    Creator Attribution
                  </h2>
                  <p className="text-sm text-blue-300/80 font-medium">
                    {fullAttribution.isOriginal ? 'Original creation' : 'Attribution information'}
                  </p>
                </div>
              </div>
              {fullAttribution.contentCredentials && (
                <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500/20 to-emerald-600/20 border-2 border-emerald-500/40 rounded-xl shadow-lg shadow-emerald-500/20">
                  <CheckCircle className="w-5 h-5 text-emerald-300" />
                  <span className="text-xs text-emerald-200 font-bold uppercase tracking-wide">C2PA Verified</span>
                </div>
              )}
            </div>

            {fullAttribution.isOriginal ? (
              <div className="p-6 bg-gradient-to-br from-emerald-500/15 via-emerald-600/10 to-blue-500/10 rounded-xl border-2 border-emerald-500/40 shadow-lg">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-emerald-500/20 rounded-xl border border-emerald-500/40">
                    <Award className="w-6 h-6 text-emerald-300" />
                  </div>
                  <div>
                    <div className="text-base font-bold text-emerald-200 mb-1">Original Creation</div>
                    <div className="text-sm text-slate-300">This is an original avatar design with full creator rights</div>
                  </div>
                </div>
              </div>
            ) : fullAttribution.attribution ? (
              <div className="space-y-5">
                {/* Attribution Type & License Badges */}
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="px-4 py-2 bg-gradient-to-r from-blue-500/20 to-blue-600/20 border-2 border-blue-500/40 rounded-xl shadow-md">
                    <span className="text-xs font-bold text-blue-200 uppercase tracking-wider">
                      {fullAttribution.attribution.attributionType}
                    </span>
                  </div>
                  {fullAttribution.attribution.licenseIdentifier && (
                    <div className="px-4 py-2 bg-gradient-to-r from-purple-500/20 to-purple-600/20 border-2 border-purple-500/40 rounded-xl shadow-md">
                      <span className="text-xs font-bold text-purple-200">
                        {fullAttribution.attribution.licenseIdentifier}
                      </span>
                    </div>
                  )}
                </div>

                {/* Original Creator */}
                <div className="p-5 bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-xl border-2 border-blue-500/30 shadow-lg">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="p-2 bg-blue-500/20 rounded-lg border border-blue-500/30">
                      <Shield className="w-4 h-4 text-blue-300" />
                    </div>
                    <div className="text-xs font-bold text-blue-300 uppercase tracking-wider">
                      Original Creator
                    </div>
                  </div>
                  <div className="text-lg text-white font-bold mb-3 tracking-tight">
                    {fullAttribution.attribution.originalCreatorId}
                  </div>
                  {fullAttribution.attribution.originalAvatarId && (
                    <Link
                      href={`/gallery/avatar/${fullAttribution.attribution.originalAvatarId}`}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/40 hover:border-blue-400/50 rounded-lg text-sm text-blue-300 hover:text-blue-200 font-semibold transition-all group"
                    >
                      <LinkIcon className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      <span>View Original Design</span>
                    </Link>
                  )}
                </div>

                {/* Contributors */}
                {fullAttribution.attribution.contributors && fullAttribution.attribution.contributors.length > 0 && (
                  <div className="p-5 bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-xl border-2 border-purple-500/30 shadow-lg">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-purple-500/20 rounded-lg border border-purple-500/30">
                        <Users className="w-4 h-4 text-purple-300" />
                      </div>
                      <div className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                        Contributors
                      </div>
                      <div className="ml-auto px-3 py-1 bg-purple-500/20 border border-purple-500/30 rounded-lg">
                        <span className="text-xs font-bold text-purple-200">{fullAttribution.attribution.contributors.length}</span>
                      </div>
                    </div>
                    <div className="space-y-3">
                      {fullAttribution.attribution.contributors.map((contributor, idx) => (
                        <div key={idx} className="flex items-start gap-3 p-3 bg-slate-800/60 hover:bg-slate-800/80 rounded-lg border border-purple-500/10 transition-all">
                          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                            <span className="text-xs font-bold text-purple-300">{idx + 1}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm text-white font-bold mb-1">{contributor.userId}</div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2 py-0.5 bg-purple-500/20 border border-purple-500/30 rounded text-xs font-semibold text-purple-300">
                                {contributor.role}
                              </span>
                              {contributor.contribution && (
                                <span className="text-xs text-slate-400">{contributor.contribution}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* License & Copyright */}
                {(fullAttribution.attribution.licenseIdentifier || fullAttribution.attribution.copyrightNotice) && (
                  <div className="p-5 bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-xl border-2 border-green-500/30 shadow-lg">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-green-500/20 rounded-lg border border-green-500/30">
                        <FileText className="w-4 h-4 text-green-300" />
                      </div>
                      <div className="text-xs font-bold text-green-300 uppercase tracking-wider">
                        License & Copyright
                      </div>
                    </div>
                    <div className="space-y-3">
                      {fullAttribution.attribution.copyrightNotice && (
                        <div className="flex items-start gap-3 p-3 bg-slate-800/60 rounded-lg border border-green-500/10">
                          <Copyright className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                          <div className="text-sm text-white font-medium leading-relaxed">
                            {fullAttribution.attribution.copyrightNotice}
                          </div>
                        </div>
                      )}
                      {fullAttribution.attribution.licenseIdentifier && (
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-400 font-medium">License:</span>
                          <span className="px-3 py-1.5 bg-green-500/20 border border-green-500/30 rounded-lg text-sm font-bold text-green-300">
                            {fullAttribution.attribution.licenseIdentifier}
                          </span>
                        </div>
                      )}
                      {fullAttribution.attribution.sourceUrl && (
                        <a
                          href={fullAttribution.attribution.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/20 hover:bg-green-500/30 border border-green-500/40 hover:border-green-400/50 rounded-lg text-sm text-green-300 hover:text-green-200 font-semibold transition-all group"
                        >
                          <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                          <span>View Source</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {/* Provenance Chain */}
                {fullAttribution.provenanceChain && fullAttribution.provenanceChain.length > 1 && (
                  <div className="p-5 bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-xl border-2 border-indigo-500/30 shadow-lg">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-indigo-500/20 rounded-lg border border-indigo-500/30">
                        <GitBranch className="w-4 h-4 text-indigo-300" />
                      </div>
                      <div className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                        Provenance Chain
                      </div>
                      <div className="ml-auto px-3 py-1 bg-indigo-500/20 border border-indigo-500/30 rounded-lg">
                        <span className="text-xs font-bold text-indigo-200">{fullAttribution.provenanceChain.length} items</span>
                      </div>
                    </div>
                    <div className="relative">
                      {/* Vertical connector line */}
                      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-500/30 via-indigo-500/20 to-indigo-500/30" />
                      <div className="space-y-4 relative">
                        {fullAttribution.provenanceChain.map((item, idx) => (
                          <div key={item.avatarId} className="flex items-start gap-4 relative">
                            {/* Number badge */}
                            <div className="flex-shrink-0 relative z-10 w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500/30 to-indigo-600/30 border-2 border-indigo-500/50 flex items-center justify-center shadow-md">
                              <span className="text-xs text-indigo-200 font-bold">{idx + 1}</span>
                            </div>
                            {/* Content */}
                            <div className="flex-1 min-w-0 pt-1">
                              <div className="p-3 bg-slate-800/60 hover:bg-slate-800/80 rounded-lg border border-indigo-500/10 transition-all">
                                <div className="flex items-center gap-2 flex-wrap mb-1.5">
                                  <Link
                                    href={`/gallery/avatar/${item.avatarId}`}
                                    className="text-sm text-white hover:text-indigo-300 font-bold transition-colors"
                                  >
                                    {item.action === 'current' ? 'Current Avatar' : 'Original Design'}
                                  </Link>
                                  <span className="text-xs text-slate-500">•</span>
                                  <span className="text-xs text-slate-400 font-medium">{item.userId}</span>
                                </div>
                                <div className="text-xs text-slate-500 font-medium">
                                  {formatDate(item.createdAt.toString())}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* C2PA Content Credentials */}
                {fullAttribution.contentCredentials && (
                  <div className="p-5 bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-xl border-2 border-emerald-500/30 shadow-lg">
                    <button
                      onClick={() => setShowAttributionDetails(!showAttributionDetails)}
                      className="w-full flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-emerald-500/20 rounded-lg border border-emerald-500/30">
                          <Shield className="w-4 h-4 text-emerald-300" />
                        </div>
                        <div className="text-left">
                          <div className="text-xs font-bold text-emerald-300 uppercase tracking-wider mb-0.5">
                            C2PA Content Credentials
                          </div>
                          <div className="text-xs text-slate-400">
                            {showAttributionDetails ? 'Hide credentials' : 'View credentials'}
                          </div>
                        </div>
                      </div>
                      <div className="p-2 bg-emerald-500/20 rounded-lg border border-emerald-500/30 group-hover:bg-emerald-500/30 transition-colors">
                        {showAttributionDetails ? (
                          <ChevronUp className="w-4 h-4 text-emerald-300" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-emerald-300" />
                        )}
                      </div>
                    </button>
                    {showAttributionDetails && (
                      <div className="mt-4 pt-4 border-t border-emerald-500/20">
                        <div className="text-xs text-slate-300 font-mono bg-slate-900/70 p-4 rounded-lg border border-emerald-500/10 overflow-x-auto">
                          <pre className="text-xs leading-relaxed">
                            {JSON.stringify(fullAttribution.contentCredentials, null, 2)}
                          </pre>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
              ) : null}
          </div>
        </div>
      )}

      {/* Fallback: Simple Original Creator Display */}
      {!fullAttribution && originalCreator && !originalCreator.isOriginal && (
        <div className="relative p-6 sm:p-8 lg:p-10 bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-pink-500/10 backdrop-blur-xl border-2 border-blue-500/30 rounded-2xl shadow-xl shadow-blue-500/10 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-transparent to-purple-500/5" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-blue-500/20">
              <div className="p-3 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-xl border-2 border-blue-500/40 shadow-lg shadow-blue-500/20">
                <Shield className="w-6 h-6 text-blue-300" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-white mb-1.5 tracking-tight">
                  Creator Attribution
                </h2>
                <p className="text-sm text-blue-300/80 font-medium">Original creator information</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="p-5 bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-xl border-2 border-blue-500/30 shadow-lg">
                <div className="flex items-center gap-2 mb-4">
                  <div className="p-2 bg-blue-500/20 rounded-lg border border-blue-500/30">
                    <Shield className="w-4 h-4 text-blue-300" />
                  </div>
                  <div className="text-xs font-bold text-blue-300 uppercase tracking-wider">
                    Original Creator
                  </div>
                </div>
                <div className="text-lg text-white font-bold mb-3 tracking-tight">
                  {originalCreator.originalCreatorId}
                </div>
                {originalCreator.originalCreatedAt && (
                  <div className="text-sm text-slate-400 font-medium">
                    Created {formatDate(originalCreator.originalCreatedAt.toISOString())}
                  </div>
                )}
              </div>
              {originalCreator.originalAvatarId && (
                <Link
                  href={`/gallery/avatar/${originalCreator.originalAvatarId}`}
                  className="flex items-center gap-3 px-5 py-3 bg-blue-500/20 hover:bg-blue-500/30 border-2 border-blue-500/40 hover:border-blue-400/50 rounded-xl text-sm text-blue-300 hover:text-blue-200 font-semibold transition-all group shadow-lg"
                >
                  <LinkIcon className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
                  <span>View Original Design</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quality Score - Simplified */}
      {qualityScore && (
        <div className="relative p-6 sm:p-8 bg-gradient-to-br from-purple-500/15 via-purple-500/10 to-pink-500/15 backdrop-blur-xl border-2 border-purple-500/30 rounded-2xl shadow-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-transparent to-pink-500/5" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-xl border border-purple-500/40">
                <Sparkles className="w-5 h-5 text-purple-200" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white mb-1">Quality</h2>
                <p className="text-sm text-purple-300/70">Generation quality score</p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-base font-semibold text-slate-300">Quality Score</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300">{qualityScore.score}</span>
                  <span className="text-lg text-slate-400 font-semibold">/100</span>
                </div>
              </div>
              <div className="relative w-full bg-slate-800/60 rounded-full h-4 overflow-hidden shadow-inner">
                <div 
                  className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 transition-all duration-700 shadow-lg shadow-purple-500/50"
                  style={{ width: `${qualityScore.score}%` }}
                />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-sm text-purple-300/80 font-semibold">{qualityScore.label} quality</p>
                <div className={`px-3 py-1.5 rounded-lg text-sm font-bold ${
                  qualityScore.score >= 90 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                  qualityScore.score >= 80 ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40' :
                  qualityScore.score >= 50 ? 'bg-slate-500/20 text-slate-300 border border-slate-500/40' :
                  qualityScore.score > 0 ? 'bg-red-500/20 text-red-300 border border-red-500/40' :
                  'bg-red-500/30 text-red-200 border-2 border-red-500/50'
                }`}>
                  {qualityScore.label}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
            </>
          )}

          {/* Attribution Tab */}
          {activeTab === 'attribution' && (
            <>
              {/* Creator Attribution - Enhanced */}
              {fullAttribution && (
                <div className="relative p-6 sm:p-8 lg:p-10 bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-pink-500/10 backdrop-blur-xl border-2 border-blue-500/30 rounded-2xl shadow-xl shadow-blue-500/10 overflow-hidden">
                  {/* Animated background gradient */}
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-transparent to-purple-500/5" />
                  <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                  
                  <div className="relative z-10">
                    {/* Header Section */}
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-6 border-b border-blue-500/20">
                      <div className="flex items-center gap-4">
                        <div className="p-3 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-xl border-2 border-blue-500/40 shadow-lg shadow-blue-500/20">
                          <Shield className="w-6 h-6 text-blue-300" />
                        </div>
                        <div>
                          <h2 className="text-xl sm:text-2xl font-bold text-white mb-1.5 tracking-tight">
                            Creator Attribution
                          </h2>
                          <p className="text-sm text-blue-300/80 font-medium">
                            {fullAttribution.isOriginal ? 'Original creation' : 'Attribution information'}
                          </p>
                        </div>
                      </div>
                      {fullAttribution.contentCredentials && (
                        <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500/20 to-emerald-600/20 border-2 border-emerald-500/40 rounded-xl shadow-lg shadow-emerald-500/20">
                          <CheckCircle className="w-5 h-5 text-emerald-300" />
                          <span className="text-xs text-emerald-200 font-bold uppercase tracking-wide">C2PA Verified</span>
                        </div>
                      )}
                    </div>

                    {fullAttribution.isOriginal ? (
                      <div className="p-6 bg-gradient-to-br from-emerald-500/15 via-emerald-600/10 to-blue-500/10 rounded-xl border-2 border-emerald-500/40 shadow-lg">
                        <div className="flex items-center gap-4">
                          <div className="p-3 bg-emerald-500/20 rounded-xl border border-emerald-500/40">
                            <Award className="w-6 h-6 text-emerald-300" />
                          </div>
                          <div>
                            <div className="text-base font-bold text-emerald-200 mb-1">Original Creation</div>
                            <div className="text-sm text-slate-300">This is an original avatar design with full creator rights</div>
                          </div>
                        </div>
                      </div>
                    ) : fullAttribution.attribution ? (
                      <div className="space-y-5">
                        {/* Attribution Type & License Badges */}
                        <div className="flex items-center gap-3 flex-wrap">
                          <div className="px-4 py-2 bg-gradient-to-r from-blue-500/20 to-blue-600/20 border-2 border-blue-500/40 rounded-xl shadow-md">
                            <span className="text-xs font-bold text-blue-200 uppercase tracking-wider">
                              {fullAttribution.attribution.attributionType}
                            </span>
                          </div>
                          {fullAttribution.attribution.licenseIdentifier && (
                            <div className="px-4 py-2 bg-gradient-to-r from-purple-500/20 to-purple-600/20 border-2 border-purple-500/40 rounded-xl shadow-md">
                              <span className="text-xs font-bold text-purple-200">
                                {fullAttribution.attribution.licenseIdentifier}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Original Creator */}
                        <div className="p-5 bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-xl border-2 border-blue-500/30 shadow-lg">
                          <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-blue-500/20 rounded-lg border border-blue-500/30">
                              <Shield className="w-4 h-4 text-blue-300" />
                            </div>
                            <div className="text-xs font-bold text-blue-300 uppercase tracking-wider">
                              Original Creator
                            </div>
                          </div>
                          <div className="text-lg text-white font-bold mb-3 tracking-tight">
                            {fullAttribution.attribution.originalCreatorId}
                          </div>
                          {fullAttribution.attribution.originalAvatarId && (
                            <Link
                              href={`/gallery/avatar/${fullAttribution.attribution.originalAvatarId}`}
                              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/40 hover:border-blue-400/50 rounded-lg text-sm text-blue-300 hover:text-blue-200 font-semibold transition-all group"
                            >
                              <LinkIcon className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                              <span>View Original Design</span>
                            </Link>
                          )}
                        </div>

                        {/* Contributors */}
                        {fullAttribution.attribution.contributors && fullAttribution.attribution.contributors.length > 0 && (
                          <div className="p-5 bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-xl border-2 border-purple-500/30 shadow-lg">
                            <div className="flex items-center gap-3 mb-4">
                              <div className="p-2 bg-purple-500/20 rounded-lg border border-purple-500/30">
                                <Users className="w-4 h-4 text-purple-300" />
                              </div>
                              <div className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                                Contributors
                              </div>
                              <div className="ml-auto px-3 py-1 bg-purple-500/20 border border-purple-500/30 rounded-lg">
                                <span className="text-xs font-bold text-purple-200">{fullAttribution.attribution.contributors.length}</span>
                              </div>
                            </div>
                            <div className="space-y-3">
                              {fullAttribution.attribution.contributors.map((contributor, idx) => (
                                <div key={idx} className="flex items-start gap-3 p-3 bg-slate-800/60 hover:bg-slate-800/80 rounded-lg border border-purple-500/10 transition-all">
                                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                                    <span className="text-xs font-bold text-purple-300">{idx + 1}</span>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="text-sm text-white font-bold mb-1">{contributor.userId}</div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <span className="px-2 py-0.5 bg-purple-500/20 border border-purple-500/30 rounded text-xs font-semibold text-purple-300">
                                        {contributor.role}
                                      </span>
                                      {contributor.contribution && (
                                        <span className="text-xs text-slate-400">{contributor.contribution}</span>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* License & Copyright */}
                        {(fullAttribution.attribution.licenseIdentifier || fullAttribution.attribution.copyrightNotice) && (
                          <div className="p-5 bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-xl border-2 border-green-500/30 shadow-lg">
                            <div className="flex items-center gap-3 mb-4">
                              <div className="p-2 bg-green-500/20 rounded-lg border border-green-500/30">
                                <FileText className="w-4 h-4 text-green-300" />
                              </div>
                              <div className="text-xs font-bold text-green-300 uppercase tracking-wider">
                                License & Copyright
                              </div>
                            </div>
                            <div className="space-y-3">
                              {fullAttribution.attribution.copyrightNotice && (
                                <div className="flex items-start gap-3 p-3 bg-slate-800/60 rounded-lg border border-green-500/10">
                                  <Copyright className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                                  <div className="text-sm text-white font-medium leading-relaxed">
                                    {fullAttribution.attribution.copyrightNotice}
                                  </div>
                                </div>
                              )}
                              {fullAttribution.attribution.licenseIdentifier && (
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-slate-400 font-medium">License:</span>
                                  <span className="px-3 py-1.5 bg-green-500/20 border border-green-500/30 rounded-lg text-sm font-bold text-green-300">
                                    {fullAttribution.attribution.licenseIdentifier}
                                  </span>
                                </div>
                              )}
                              {fullAttribution.attribution.sourceUrl && (
                                <a
                                  href={fullAttribution.attribution.sourceUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/20 hover:bg-green-500/30 border border-green-500/40 hover:border-green-400/50 rounded-lg text-sm text-green-300 hover:text-green-200 font-semibold transition-all group"
                                >
                                  <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                                  <span>View Source</span>
                                </a>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Provenance Chain */}
                        {fullAttribution.provenanceChain && fullAttribution.provenanceChain.length > 1 && (
                          <div className="p-5 bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-xl border-2 border-indigo-500/30 shadow-lg">
                            <div className="flex items-center gap-3 mb-4">
                              <div className="p-2 bg-indigo-500/20 rounded-lg border border-indigo-500/30">
                                <GitBranch className="w-4 h-4 text-indigo-300" />
                              </div>
                              <div className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                                Provenance Chain
                              </div>
                              <div className="ml-auto px-3 py-1 bg-indigo-500/20 border border-indigo-500/30 rounded-lg">
                                <span className="text-xs font-bold text-indigo-200">{fullAttribution.provenanceChain.length} items</span>
                              </div>
                            </div>
                            <div className="relative">
                              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-500/30 via-indigo-500/20 to-indigo-500/30" />
                              <div className="space-y-4 relative">
                                {fullAttribution.provenanceChain.map((item, idx) => (
                                  <div key={item.avatarId} className="flex items-start gap-4 relative">
                                    <div className="flex-shrink-0 relative z-10 w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500/30 to-indigo-600/30 border-2 border-indigo-500/50 flex items-center justify-center shadow-md">
                                      <span className="text-xs text-indigo-200 font-bold">{idx + 1}</span>
                                    </div>
                                    <div className="flex-1 min-w-0 pt-1">
                                      <div className="p-3 bg-slate-800/60 hover:bg-slate-800/80 rounded-lg border border-indigo-500/10 transition-all">
                                        <div className="flex items-center gap-2 flex-wrap mb-1.5">
                                          <Link
                                            href={`/gallery/avatar/${item.avatarId}`}
                                            className="text-sm text-white hover:text-indigo-300 font-bold transition-colors"
                                          >
                                            {item.action === 'current' ? 'Current Avatar' : 'Original Design'}
                                          </Link>
                                          <span className="text-xs text-slate-500">•</span>
                                          <span className="text-xs text-slate-400 font-medium">{item.userId}</span>
                                        </div>
                                        <div className="text-xs text-slate-500 font-medium">
                                          {formatDate(item.createdAt.toString())}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {/* C2PA Content Credentials */}
                        {fullAttribution.contentCredentials && (
                          <div className="p-5 bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-xl border-2 border-emerald-500/30 shadow-lg">
                            <button
                              onClick={() => setShowAttributionDetails(!showAttributionDetails)}
                              className="w-full flex items-center justify-between group"
                            >
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-emerald-500/20 rounded-lg border border-emerald-500/30">
                                  <Shield className="w-4 h-4 text-emerald-300" />
                                </div>
                                <div className="text-left">
                                  <div className="text-xs font-bold text-emerald-300 uppercase tracking-wider mb-0.5">
                                    C2PA Content Credentials
                                  </div>
                                  <div className="text-xs text-slate-400">
                                    {showAttributionDetails ? 'Hide credentials' : 'View credentials'}
                                  </div>
                                </div>
                              </div>
                              <div className="p-2 bg-emerald-500/20 rounded-lg border border-emerald-500/30 group-hover:bg-emerald-500/30 transition-colors">
                                {showAttributionDetails ? (
                                  <ChevronUp className="w-4 h-4 text-emerald-300" />
                                ) : (
                                  <ChevronDown className="w-4 h-4 text-emerald-300" />
                                )}
                              </div>
                            </button>
                            {showAttributionDetails && (
                              <div className="mt-4 pt-4 border-t border-emerald-500/20">
                                <div className="text-xs text-slate-300 font-mono bg-slate-900/70 p-4 rounded-lg border border-emerald-500/10 overflow-x-auto">
                                  <pre className="text-xs leading-relaxed">
                                    {JSON.stringify(fullAttribution.contentCredentials, null, 2)}
                                  </pre>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ) : null}
                  </div>
                </div>
              )}

              {/* Fallback: Simple Original Creator Display */}
              {!fullAttribution && originalCreator && !originalCreator.isOriginal && (
                <div className="relative p-6 sm:p-8 lg:p-10 bg-gradient-to-br from-blue-500/10 via-purple-500/5 to-pink-500/10 backdrop-blur-xl border-2 border-blue-500/30 rounded-2xl shadow-xl shadow-blue-500/10 overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-transparent to-purple-500/5" />
                  <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-6 pb-6 border-b border-blue-500/20">
                      <div className="p-3 bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-xl border-2 border-blue-500/40 shadow-lg shadow-blue-500/20">
                        <Shield className="w-6 h-6 text-blue-300" />
                      </div>
                      <div>
                        <h2 className="text-xl sm:text-2xl font-bold text-white mb-1.5 tracking-tight">
                          Creator Attribution
                        </h2>
                        <p className="text-sm text-blue-300/80 font-medium">Original creator information</p>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="p-5 bg-gradient-to-br from-slate-800/80 to-slate-900/80 rounded-xl border-2 border-blue-500/30 shadow-lg">
                        <div className="flex items-center gap-2 mb-4">
                          <div className="p-2 bg-blue-500/20 rounded-lg border border-blue-500/30">
                            <Shield className="w-4 h-4 text-blue-300" />
                          </div>
                          <div className="text-xs font-bold text-blue-300 uppercase tracking-wider">
                            Original Creator
                          </div>
                        </div>
                        <div className="text-lg text-white font-bold mb-3 tracking-tight">
                          {originalCreator.originalCreatorId}
                        </div>
                        {originalCreator.originalCreatedAt && (
                          <div className="text-sm text-slate-400 font-medium">
                            Created {formatDate(originalCreator.originalCreatedAt.toISOString())}
                          </div>
                        )}
                      </div>
                      {originalCreator.originalAvatarId && (
                        <Link
                          href={`/gallery/avatar/${originalCreator.originalAvatarId}`}
                          className="flex items-center gap-3 px-5 py-3 bg-blue-500/20 hover:bg-blue-500/30 border-2 border-blue-500/40 hover:border-blue-400/50 rounded-xl text-sm text-blue-300 hover:text-blue-200 font-semibold transition-all group shadow-lg"
                        >
                          <LinkIcon className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
                          <span>View Original Design</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Technical Tab */}
          {activeTab === 'technical' && (
            <>
              {/* Advanced Details - Collapsible */}
              <div className="relative p-6 sm:p-8 bg-gradient-to-br from-slate-900/50 via-slate-900/40 to-slate-950/50 backdrop-blur-xl border-2 border-slate-700/30 rounded-2xl shadow-xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-slate-800/10 via-transparent to-slate-800/10" />
                <div className="relative z-10">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full flex items-center justify-between mb-6 group"
            aria-expanded={showAdvanced}
            aria-label="Toggle advanced details"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-br from-slate-700/50 to-slate-800/50 rounded-xl border-2 border-slate-600/30 shadow-lg">
                <Info className="w-5 h-5 text-slate-300" />
              </div>
              <div className="text-left">
                <h2 className="text-lg font-bold text-white mb-1">Advanced Details</h2>
                <p className="text-sm text-slate-400">Technical information & verification</p>
              </div>
            </div>
            {showAdvanced ? (
              <ChevronUp className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
            ) : (
              <ChevronDown className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
            )}
          </button>

          {showAdvanced && (
            <div className="space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
              {/* Verification Status */}
              {verification && (
                <div className={`p-4 rounded-xl border-2 shadow-lg ${
                  verification.isValid 
                    ? 'bg-gradient-to-br from-emerald-500/20 to-emerald-600/10 border-emerald-500/50 shadow-emerald-500/20' 
                    : 'bg-gradient-to-br from-red-500/20 to-red-600/10 border-red-500/50 shadow-red-500/20'
                }`}>
                  <div className="flex items-center gap-3">
                    {verification.isValid ? (
                      <>
                        <div className="p-2 bg-emerald-500/30 rounded-lg">
                          <Shield className="w-5 h-5 text-emerald-300" />
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-bold text-emerald-300 mb-1">Provenance Verified</div>
                          <div className="text-xs text-emerald-400/80 font-mono">Checksum: {formatHash(verification.checksum, 6)}</div>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="p-2 bg-red-500/30 rounded-lg">
                          <AlertCircle className="w-5 h-5 text-red-300" />
                        </div>
                        <div className="text-sm font-bold text-red-300">Verification Failed</div>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Technical Hashes */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wide">Technical Identifiers</h3>
                
                {/* Content Hash */}
                {contentHash && (
                  <div className="p-4 bg-gradient-to-br from-slate-900/60 to-slate-950/60 rounded-xl border border-purple-500/30 shadow-md">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Hash className="w-3.5 h-3.5 text-purple-400" />
                        <span className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Content Hash</span>
                        <span className="text-[10px] text-slate-500 font-mono">SHA-256</span>
                      </div>
                      <button
                        onClick={() => handleCopyHash(contentHash, 'contentHash')}
                        className="p-2 hover:bg-purple-500/20 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                        title="Copy Content Hash"
                      >
                        {copiedHash === 'contentHash' ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Hash className="w-4 h-4 text-slate-400 hover:text-purple-400 transition-colors" />
                        )}
                      </button>
                    </div>
                    <code className="text-xs text-slate-200 font-mono break-all leading-relaxed block">
                      {formatHash(contentHash)}
                    </code>
                  </div>
                )}

                {/* Secondary Identifiers Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {contentAddress && (
                    <div className="p-4 bg-gradient-to-br from-slate-900/50 to-slate-950/50 rounded-xl border border-purple-500/25 shadow-md">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <LinkIcon className="w-3.5 h-3.5 text-blue-400" />
                          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Content Address</span>
                        </div>
                        <button
                          onClick={() => handleCopyHash(contentAddress, 'contentAddress')}
                          className="p-1.5 hover:bg-purple-500/20 rounded-lg transition-all"
                          title="Copy Content Address"
                        >
                          {copiedHash === 'contentAddress' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <LinkIcon className="w-3.5 h-3.5 text-slate-400 hover:text-purple-400 transition-colors" />
                          )}
                        </button>
                      </div>
                      <code className="text-xs text-slate-200 font-mono break-all leading-relaxed block">
                        {contentAddress}
                      </code>
                    </div>
                  )}

                  {transactionHash && (
                    <div className="p-4 bg-gradient-to-br from-slate-900/50 to-slate-950/50 rounded-xl border border-purple-500/25 shadow-md">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Hash className="w-3.5 h-3.5 text-amber-400" />
                          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Transaction Hash</span>
                        </div>
                        <button
                          onClick={() => handleCopyHash(transactionHash, 'transactionHash')}
                          className="p-1.5 hover:bg-purple-500/20 rounded-lg transition-all"
                          title="Copy Transaction Hash"
                        >
                          {copiedHash === 'transactionHash' ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Hash className="w-3.5 h-3.5 text-slate-400 hover:text-purple-400 transition-colors" />
                          )}
                        </button>
                      </div>
                      <code className="text-xs text-slate-200 font-mono break-all leading-relaxed block">
                        {formatHash(transactionHash, 10)}
                      </code>
                    </div>
                  )}

                  {blockNumber && (
                    <div className="p-4 bg-gradient-to-br from-slate-900/50 to-slate-950/50 rounded-xl border border-purple-500/25 shadow-md">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2 h-2 rounded-full bg-purple-400" />
                        <span className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Block Number</span>
                      </div>
                      <code className="text-lg text-purple-300 font-mono font-bold">#{blockNumber.toLocaleString()}</code>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
            </>
          )}

          {/* Marketplace Tab */}
          {activeTab === 'marketplace' && (
            <>
              {/* Marketplace Compatibility Info */}
              {erc721Metadata && (
                <div className="pt-4 border-t border-slate-700/30">
                  <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wide mb-4">Marketplace Compatibility</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="text-xs font-semibold text-slate-400 mb-2">Supported Marketplaces</div>
                      <div className="flex flex-wrap gap-2">
                        {(['opensea', 'rarible', 'foundation', 'superrare', 'knownorigin', 'zora'] as const).map((marketplace) => (
                          <div
                            key={marketplace}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                              selectedMarketplace === marketplace
                                ? 'bg-purple-500/20 border-purple-500/40 text-purple-300'
                                : 'bg-slate-800/50 border-slate-700/50 text-slate-400'
                            }`}
                          >
                            {marketplace.charAt(0).toUpperCase() + marketplace.slice(1)}
                          </div>
                        ))}
                      </div>
                    </div>

                    {tokenURI && (
                      <div className="p-4 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border border-purple-500/20">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <Hash className="w-4 h-4 text-purple-400" />
                            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Token URI</span>
                          </div>
                          <button
                            onClick={() => handleCopyHash(tokenURI, 'tokenURI')}
                            className="p-1.5 hover:bg-purple-500/20 rounded-lg transition-all"
                            title="Copy Token URI"
                          >
                            {copiedHash === 'tokenURI' ? (
                              <Check className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <Hash className="w-4 h-4 text-slate-400 hover:text-purple-400 transition-colors" />
                            )}
                          </button>
                        </div>
                        <code className="text-xs text-purple-300 font-mono break-all leading-relaxed block">
                          {tokenURI}
                        </code>
                      </div>
                    )}

                    {(royaltyInfo || (erc721Metadata?.royalties && erc721Metadata.royalties.length > 0)) && (
                      <div className="p-4 bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 rounded-xl border-2 border-emerald-500/30">
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles className="w-4 h-4 text-emerald-400" />
                          <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Royalties</span>
                        </div>
                        <div className="text-2xl font-bold text-emerald-300">
                          {royaltyInfo ? (royaltyInfo.percentage / 100) : (erc721Metadata.royalties![0].value / 100)}%
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <select
                        value={selectedMarketplace}
                        onChange={(e) => setSelectedMarketplace(e.target.value as any)}
                        className="px-3 py-2 text-sm bg-slate-800/50 border border-white/10 rounded-lg text-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                        aria-label="Select marketplace format"
                      >
                        <option value="opensea">OpenSea</option>
                        <option value="rarible">Rarible</option>
                        <option value="foundation">Foundation</option>
                        <option value="superrare">SuperRare</option>
                        <option value="knownorigin">KnownOrigin</option>
                        <option value="zora">Zora</option>
                      </select>
                      <button
                        onClick={async () => {
                          try {
                            const result = await convertMetadataFormat(avatar.id, selectedMarketplace);
                            navigator.clipboard.writeText(JSON.stringify(result.metadata, null, 2));
                            setCopiedHash('metadata');
                          } catch (error) {
                            navigator.clipboard.writeText(JSON.stringify(erc721Metadata, null, 2));
                            setCopiedHash('metadata');
                          }
                        }}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-slate-400 hover:text-purple-300 hover:bg-purple-500/10 rounded-lg transition-colors border border-purple-500/20"
                        title={`Copy ${selectedMarketplace.charAt(0).toUpperCase() + selectedMarketplace.slice(1)} Metadata`}
                      >
                        {copiedHash === 'metadata' ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-400" />
                            <span className="text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Hash className="w-4 h-4" />
                            <span>Copy Metadata</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Marketplace Tab */}
          {activeTab === 'marketplace' && (
            <>
              {/* Marketplace Compatibility Info */}
              {erc721Metadata && (
                <div className="relative p-6 sm:p-8 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-pink-500/10 backdrop-blur-xl border-2 border-purple-500/20 rounded-2xl shadow-xl overflow-hidden">
          <div className="absolute top-0 left-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-500/30">
                <LinkIcon className="w-5 h-5 text-purple-300" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white mb-1">Marketplace Compatibility</h2>
                <p className="text-xs text-purple-300/70 uppercase tracking-wider font-semibold">Multi-Platform Support</p>
              </div>
            </div>
            <div className="space-y-6">
              {/* Marketplace Grid */}
              <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 px-1">Supported Marketplaces</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {(['opensea', 'rarible', 'foundation', 'superrare', 'knownorigin', 'zora'] as const).map((marketplace) => (
                    <div
                      key={marketplace}
                      className={`p-4 rounded-xl border-2 text-sm font-semibold text-center transition-all cursor-pointer group/marketplace ${
                        selectedMarketplace === marketplace
                          ? 'bg-gradient-to-br from-purple-500/30 to-pink-500/20 border-purple-500/60 text-purple-200 shadow-lg shadow-purple-500/20 scale-105'
                          : 'bg-gradient-to-br from-slate-800/60 to-slate-900/60 border-purple-500/20 text-slate-300 hover:border-purple-500/40 hover:bg-purple-500/10'
                      }`}
                      onClick={() => setSelectedMarketplace(marketplace)}
                    >
                      <div className="flex items-center justify-center gap-2">
                        {selectedMarketplace === marketplace && (
                          <CheckCircle className="w-4 h-4 text-purple-300" />
                        )}
                        <span>{marketplace.charAt(0).toUpperCase() + marketplace.slice(1)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Token URI & Royalties */}
              <div className="pt-4 border-t-2 border-purple-500/20 space-y-4">
                {tokenURI && (
                  <div className="p-4 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border border-purple-500/20 hover:border-purple-500/40 transition-all group/uri">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Hash className="w-4 h-4 text-purple-400" />
                        <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Token URI</span>
                      </div>
                      <button
                        onClick={() => handleCopyHash(tokenURI, 'tokenURI')}
                        className="p-1.5 hover:bg-purple-500/20 rounded-lg transition-all group/copy focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                        title="Copy Token URI"
                      >
                        {copiedHash === 'tokenURI' ? (
                          <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                        ) : (
                          <Hash className="w-4 h-4 text-slate-400 group-hover/copy:text-purple-400 transition-colors" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    <code className="text-xs text-purple-300 font-mono break-all leading-relaxed group-hover/uri:text-purple-200 transition-colors block">
                      {tokenURI}
                    </code>
                  </div>
                )}
                {(royaltyInfo || (erc721Metadata?.royalties && erc721Metadata.royalties.length > 0)) && (
                  <div className="p-4 bg-gradient-to-br from-emerald-500/10 to-emerald-600/5 rounded-xl border-2 border-emerald-500/30 shadow-lg">
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Royalties</span>
                      <span className="text-[10px] text-emerald-400/70 font-mono">EIP-2981</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-emerald-300">
                        {royaltyInfo ? (royaltyInfo.percentage / 100) : (erc721Metadata.royalties![0].value / 100)}%
                      </span>
                      {royaltyInfo && (
                        <span className="text-xs text-emerald-400/70 font-mono">
                          ({royaltyInfo.basisPoints} basis points)
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};


