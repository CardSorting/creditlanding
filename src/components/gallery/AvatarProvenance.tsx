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

import { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import { CheckCircle, Clock, Zap, Sparkles, Hash, Calendar, Cpu, Image as ImageIcon, Fingerprint, Shield, Check, AlertCircle, Link as LinkIcon, Loader, RefreshCw } from 'lucide-react';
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

  // Loading skeleton component
  const HashSkeleton = () => (
    <div className="p-3 bg-slate-900/50 rounded-lg border border-purple-500/20 animate-pulse">
      <div className="h-4 bg-slate-700/50 rounded mb-2 w-24" />
      <div className="h-5 bg-slate-700/50 rounded w-full" />
    </div>
  );

  return (
    <div className="space-y-8" role="region" aria-label="Avatar Provenance">
      {/* Error Banner */}
      {state.error && state.retryCount === 0 && (
        <div className="p-5 bg-gradient-to-r from-red-500/10 to-red-600/10 border-l-4 border-red-500 rounded-xl flex items-start gap-4 shadow-lg shadow-red-500/10">
          <AlertCircle className="w-6 h-6 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <h4 className="text-base font-bold text-red-300 mb-2">Error Loading Provenance</h4>
            <p className="text-sm text-red-400/90 mb-4 leading-relaxed">{state.error}</p>
            <button
              onClick={() => generateProvenanceData(0)}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 rounded-lg text-sm font-semibold text-red-300 transition-all hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-500/50"
              aria-label="Retry loading provenance data"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Unique Identifier - ERC-721 Standard - PRIMARY SECTION */}
      <div className="relative p-6 sm:p-8 bg-gradient-to-br from-purple-500/10 via-purple-500/5 to-pink-500/10 backdrop-blur-xl border-2 border-purple-500/30 rounded-2xl shadow-xl shadow-purple-500/10 overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-50" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-purple-500/20 rounded-xl border border-purple-500/30">
                <Fingerprint className="w-5 h-5 text-purple-300" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white mb-1">Unique Identifier</h2>
                <p className="text-xs text-purple-300/70 uppercase tracking-wider font-semibold">ERC-721 Standard</p>
              </div>
            </div>
            {state.loading ? (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-500/30 border border-slate-500/40 rounded-lg shadow-md" role="status" aria-label="Loading provenance data">
                <Loader className="w-4 h-4 text-slate-300 animate-spin" aria-hidden="true" />
                <span className="text-sm text-slate-300 font-semibold">Loading...</span>
              </div>
            ) : verification?.isValid ? (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/30 border-2 border-emerald-500/50 rounded-lg shadow-lg shadow-emerald-500/20" role="status" aria-label="Provenance verified">
                <Shield className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                <span className="text-sm text-emerald-300 font-bold">Verified</span>
              </div>
            ) : null}
          </div>
        <div className="space-y-4">
          {/* Token ID - PRIMARY FIELD */}
          {state.loading ? (
            <HashSkeleton />
          ) : (
            <div className="p-4 bg-gradient-to-br from-slate-900/80 to-slate-950/80 rounded-xl border-2 border-purple-500/40 shadow-lg hover:border-purple-400/60 transition-all group/token">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                  <span className="text-xs font-bold text-purple-300 uppercase tracking-widest">Token ID</span>
                </div>
                <button
                  onClick={() => handleCopyHash(avatar.id, 'tokenId')}
                  className="p-2 hover:bg-purple-500/20 rounded-lg transition-all group/copy focus:outline-none focus:ring-2 focus:ring-purple-500/50 hover:scale-110"
                  title="Copy Token ID"
                  aria-label="Copy token ID to clipboard"
                >
                  {copiedHash === 'tokenId' ? (
                    <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Hash className="w-4 h-4 text-slate-400 group-hover/copy:text-purple-400 transition-colors" aria-hidden="true" />
                  )}
                </button>
              </div>
              <code className="text-base text-white font-mono break-all font-semibold group-hover/token:text-purple-200 transition-colors" aria-label={`Token ID: ${avatar.id}`}>
                {avatar.id}
              </code>
            </div>
          )}

          {/* Content Hash (SHA-256) */}
          {state.loading ? (
            <HashSkeleton />
          ) : contentHash ? (
            <div className="p-4 bg-gradient-to-br from-slate-900/60 to-slate-950/60 rounded-xl border border-purple-500/30 shadow-md hover:border-purple-400/50 transition-all group/hash">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Hash className="w-3.5 h-3.5 text-purple-400" />
                  <span className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Content Hash</span>
                  <span className="text-[10px] text-slate-500 font-mono">SHA-256</span>
                </div>
                <button
                  onClick={() => handleCopyHash(contentHash, 'contentHash')}
                  className="p-2 hover:bg-purple-500/20 rounded-lg transition-all group/copy focus:outline-none focus:ring-2 focus:ring-purple-500/50 hover:scale-110"
                  title="Copy Content Hash"
                  aria-label="Copy content hash to clipboard"
                >
                  {copiedHash === 'contentHash' ? (
                    <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Hash className="w-4 h-4 text-slate-400 group-hover/copy:text-purple-400 transition-colors" aria-hidden="true" />
                  )}
                </button>
              </div>
              <code className="text-sm text-slate-200 font-mono break-all leading-relaxed group-hover/hash:text-white transition-colors" title={contentHash} aria-label={`Content hash: ${formatHash(contentHash)}`}>
                {formatHash(contentHash)}
              </code>
            </div>
          ) : null}

          {/* Secondary Identifiers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Content Address (IPFS-style CID) */}
            {contentAddress && (
              <div className="p-4 bg-gradient-to-br from-slate-900/50 to-slate-950/50 rounded-xl border border-purple-500/25 shadow-md hover:border-purple-400/40 transition-all group/cid">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <LinkIcon className="w-3.5 h-3.5 text-blue-400" />
                    <span className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Content Address</span>
                  </div>
                  <button
                    onClick={() => handleCopyHash(contentAddress, 'contentAddress')}
                    className="p-1.5 hover:bg-purple-500/20 rounded-lg transition-all group/copy focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    title="Copy Content Address"
                    aria-label="Copy content address to clipboard"
                  >
                    {copiedHash === 'contentAddress' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <LinkIcon className="w-3.5 h-3.5 text-slate-400 group-hover/copy:text-purple-400 transition-colors" />
                    )}
                  </button>
                </div>
                <code className="text-xs text-slate-200 font-mono break-all leading-relaxed group-hover/cid:text-white transition-colors" title={contentAddress}>
                  {contentAddress}
                </code>
              </div>
            )}

            {/* Transaction Hash */}
            {transactionHash && (
              <div className="p-4 bg-gradient-to-br from-slate-900/50 to-slate-950/50 rounded-xl border border-purple-500/25 shadow-md hover:border-purple-400/40 transition-all group/tx">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Hash className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Transaction Hash</span>
                  </div>
                  <button
                    onClick={() => handleCopyHash(transactionHash, 'transactionHash')}
                    className="p-1.5 hover:bg-purple-500/20 rounded-lg transition-all group/copy focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    title="Copy Transaction Hash"
                    aria-label="Copy transaction hash to clipboard"
                  >
                    {copiedHash === 'transactionHash' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Hash className="w-3.5 h-3.5 text-slate-400 group-hover/copy:text-purple-400 transition-colors" />
                    )}
                  </button>
                </div>
                <code className="text-xs text-slate-200 font-mono break-all leading-relaxed group-hover/tx:text-white transition-colors" title={transactionHash}>
                  {formatHash(transactionHash, 10)}
                </code>
              </div>
            )}

            {/* Block Number */}
            {blockNumber && (
              <div className="p-4 bg-gradient-to-br from-slate-900/50 to-slate-950/50 rounded-xl border border-purple-500/25 shadow-md hover:border-purple-400/40 transition-all">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 rounded-full bg-purple-400" />
                  <span className="text-xs font-semibold text-slate-300 uppercase tracking-wide">Block Number</span>
                </div>
                <code className="text-lg text-purple-300 font-mono font-bold">#{blockNumber.toLocaleString()}</code>
              </div>
            )}
          </div>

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
        </div>
        </div>
      </div>

      {/* Generation Chain / Provenance - Blockchain-Style Timeline */}
      <div className="relative p-6 sm:p-8 bg-gradient-to-br from-slate-900/40 to-slate-950/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-xl overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-transparent to-pink-500/5" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-500/30">
              <Zap className="w-5 h-5 text-purple-300" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white mb-1">Generation Chain</h2>
              <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Provenance Timeline</p>
            </div>
          </div>
          <div className="space-y-4">
            {provenanceEvents.map((event, index) => {
            const EventIcon = event.icon;
            const isLast = index === provenanceEvents.length - 1;
            const eventTxHash = generateTransactionHash(`${event.id}-${event.timestamp}`);
            
            return (
              <div key={event.id} className="relative flex items-start gap-4 group/event">
                {/* Timeline Line */}
                {!isLast && (
                  <div className="absolute left-5 top-10 bottom-0 w-0.5 bg-gradient-to-b from-purple-500/40 via-purple-500/20 to-transparent" />
                )}
                
                {/* Icon with glow */}
                <div className={`relative z-10 p-3 rounded-xl ${event.bgColor} border-2 ${event.borderColor} shadow-xl group-hover/event:scale-110 transition-all duration-300`}>
                  <EventIcon className={`w-5 h-5 ${event.color}`} />
                  <div className={`absolute inset-0 rounded-xl ${event.bgColor} opacity-0 group-hover/event:opacity-60 blur-lg transition-opacity duration-300`} />
                  <div className="absolute -inset-1 rounded-xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 opacity-0 group-hover/event:opacity-100 blur-md transition-opacity duration-300" />
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0 pl-2">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <h4 className="text-base font-bold text-white group-hover/event:text-purple-200 transition-colors">{event.label}</h4>
                    <span className={`text-[10px] px-2.5 py-1 rounded-lg font-bold uppercase tracking-wider ${event.bgColor} ${event.color} border-2 ${event.borderColor} shadow-md`}>
                      {event.type}
                    </span>
                    {blockNumber && (
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800/70 text-slate-300 border border-slate-700/50 font-mono font-semibold">
                        Block #{blockNumber + index}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-300 mb-3 leading-relaxed group-hover/event:text-slate-200 transition-colors">{event.description}</p>
                  <div className="flex items-center gap-3 flex-wrap p-3 bg-slate-900/40 rounded-lg border border-slate-700/30">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <time dateTime={event.timestamp} className="text-xs text-slate-400 font-mono font-semibold">
                        {formatDate(event.timestamp)}
                      </time>
                    </div>
                    <div className="w-1 h-1 rounded-full bg-purple-400/50" />
                    <button
                      onClick={() => handleCopyHash(eventTxHash, `event-${event.id}`)}
                      className="flex items-center gap-1.5 px-2 py-1 text-xs text-slate-400 hover:text-purple-400 hover:bg-purple-500/10 rounded-lg transition-all group/txhash"
                      title="Copy Event Transaction Hash"
                    >
                      {copiedHash === `event-${event.id}` ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400 font-semibold">Copied</span>
                        </>
                      ) : (
                        <>
                          <Hash className="w-3.5 h-3.5 group-hover/txhash:text-purple-400 transition-colors" />
                          <span className="font-mono group-hover/txhash:text-purple-300 transition-colors">{formatHash(eventTxHash, 6)}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
            })}
          </div>
        </div>
      </div>

      {/* Style Traits / Attributes - ERC-721 Standard */}
      {styleMetadata?.hasMetadata && styleMetadata.style && (
        <div className="relative p-6 sm:p-8 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-pink-500/10 backdrop-blur-xl border-2 border-purple-500/20 rounded-2xl shadow-xl overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-500/30">
                  <Sparkles className="w-5 h-5 text-purple-300" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white mb-1">Attributes & Traits</h2>
                  <p className="text-xs text-purple-300/70 uppercase tracking-wider font-semibold">ERC-721 Standard</p>
                </div>
              </div>
            {erc721Metadata && (
              <div className="flex items-center gap-2">
                <select
                  value={selectedMarketplace}
                  onChange={(e) => setSelectedMarketplace(e.target.value as any)}
                  className="px-2 py-1 text-xs bg-slate-800/50 border border-white/10 rounded text-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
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
                      // Use backend conversion for consistency
                      const result = await convertMetadataFormat(avatar.id, selectedMarketplace);
                      navigator.clipboard.writeText(JSON.stringify(result.metadata, null, 2));
                      setCopiedHash('metadata');
                    } catch (error) {
                      // Fallback to client-side copy
                      navigator.clipboard.writeText(JSON.stringify(erc721Metadata, null, 2));
                      setCopiedHash('metadata');
                    }
                  }}
                  className="flex items-center gap-1.5 px-2 py-1 text-xs text-slate-400 hover:text-purple-300 hover:bg-purple-500/10 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  title={`Copy ${selectedMarketplace.charAt(0).toUpperCase() + selectedMarketplace.slice(1)} Metadata`}
                  aria-label={`Copy ${selectedMarketplace} metadata JSON`}
                >
                  {copiedHash === 'metadata' ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Hash className="w-3 h-3" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Primary Traits */}
            <div className="p-5 bg-gradient-to-br from-slate-800/70 to-slate-900/70 rounded-xl border-2 border-purple-500/30 shadow-lg hover:border-purple-400/50 hover:shadow-xl transition-all group/trait">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 rounded-full bg-purple-400" />
                <div className="text-xs font-bold text-purple-300 uppercase tracking-widest">Style Name</div>
              </div>
              <div className="text-lg font-bold text-white group-hover/trait:text-purple-200 transition-colors">{styleMetadata.displayName}</div>
            </div>
            <div className="p-5 bg-gradient-to-br from-slate-800/70 to-slate-900/70 rounded-xl border-2 border-purple-500/30 shadow-lg hover:border-purple-400/50 hover:shadow-xl transition-all group/trait">
              <div className="flex items-center gap-2 mb-3">
                <Hash className="w-3 h-3 text-purple-400" />
                <div className="text-xs font-bold text-purple-300 uppercase tracking-widest">Style ID</div>
              </div>
              <div className="text-lg font-bold text-white font-mono group-hover/trait:text-purple-200 transition-colors">{styleMetadata.style.id}</div>
            </div>
            
            {/* Description - Full Width */}
            <div className="p-5 bg-gradient-to-br from-slate-800/70 to-slate-900/70 rounded-xl border-2 border-purple-500/30 shadow-lg hover:border-purple-400/50 hover:shadow-xl transition-all col-span-1 md:col-span-2 group/desc">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <div className="text-xs font-bold text-purple-300 uppercase tracking-widest">Description</div>
              </div>
              <div className="text-base text-white leading-relaxed group-hover/desc:text-purple-100 transition-colors">{styleMetadata.style.description}</div>
            </div>
            
            {/* Secondary Traits */}
            <div className="p-4 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border border-purple-500/20 shadow-md hover:border-purple-400/40 transition-all">
              <div className="text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wide">Category</div>
              <div className="text-sm font-bold text-white">Art Style</div>
            </div>
            <div className="p-4 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl border-2 border-purple-500/40 shadow-md hover:border-purple-400/60 transition-all">
              <div className="text-xs font-semibold text-purple-300 mb-2 uppercase tracking-wide">Rarity</div>
              <div className="text-sm font-bold text-purple-200">Unique</div>
            </div>
          </div>
          </div>
        </div>
      )}

      {/* Technical Metadata */}
      <div className="relative p-6 sm:p-8 bg-gradient-to-br from-slate-900/50 via-slate-900/40 to-slate-950/50 backdrop-blur-xl border-2 border-slate-700/30 rounded-2xl shadow-xl overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-800/10 via-transparent to-slate-800/10" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-gradient-to-br from-slate-700/50 to-slate-800/50 rounded-xl border-2 border-slate-600/30 shadow-lg">
              <Cpu className="w-6 h-6 text-slate-200" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white mb-1.5">Technical Metadata</h2>
              <p className="text-xs text-slate-400 uppercase tracking-widest font-bold">Generation Details</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Created Date - Primary */}
            <div className="p-5 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border-2 border-slate-700/40 shadow-lg hover:border-slate-600/60 transition-all group/tech">
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-blue-500/20 rounded-lg border border-blue-500/30">
                  <Calendar className="w-4 h-4 text-blue-400" />
                </div>
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Created</span>
              </div>
              <time dateTime={avatar.createdAt} className="text-base text-white font-bold group-hover/tech:text-blue-200 transition-colors">
                {formatDate(avatar.createdAt)}
              </time>
            </div>

            {/* Status - Primary */}
            <div className="p-5 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border-2 border-slate-700/40 shadow-lg hover:border-slate-600/60 transition-all group/tech">
              <div className="flex items-center gap-3 mb-3">
                <div className={`p-2 rounded-lg border ${
                  avatar.status === 'completed' ? 'bg-emerald-500/20 border-emerald-500/30' :
                  avatar.status === 'processing' ? 'bg-blue-500/20 border-blue-500/30' :
                  avatar.status === 'pending' ? 'bg-yellow-500/20 border-yellow-500/30' :
                  'bg-red-500/20 border-red-500/30'
                }`}>
                  <ImageIcon className={`w-4 h-4 ${
                    avatar.status === 'completed' ? 'text-emerald-400' :
                    avatar.status === 'processing' ? 'text-blue-400' :
                    avatar.status === 'pending' ? 'text-yellow-400' :
                    'text-red-400'
                  }`} />
                </div>
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Status</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-base font-bold ${
                  avatar.status === 'completed' ? 'text-emerald-400' :
                  avatar.status === 'processing' ? 'text-blue-400' :
                  avatar.status === 'pending' ? 'text-yellow-400' :
                  'text-red-400'
                }`}>
                  {avatar.status.charAt(0).toUpperCase() + avatar.status.slice(1)}
                </span>
                {avatar.status === 'completed' && (
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                )}
              </div>
            </div>

            {/* Processing Time */}
            {avatar.processingTimeMs && (
              <div className="p-5 bg-gradient-to-br from-slate-800/60 to-slate-900/60 rounded-xl border-2 border-slate-700/40 shadow-lg hover:border-slate-600/60 transition-all group/tech md:col-span-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-500/20 rounded-lg border border-purple-500/30">
                      <Zap className="w-4 h-4 text-purple-400" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1">Processing Time</span>
                      <span className="text-lg text-white font-bold font-mono group-hover/tech:text-purple-200 transition-colors">
                        {avatar.processingTimeMs < 1000 
                          ? `${avatar.processingTimeMs}ms` 
                          : `${(avatar.processingTimeMs / 1000).toFixed(1)}s`}
                      </span>
                    </div>
                  </div>
                  {qualityScore && (
                    <div className={`px-4 py-2 rounded-xl border-2 font-bold ${
                      qualityScore.score >= 90 ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' :
                      qualityScore.score >= 80 ? 'bg-blue-500/20 border-blue-500/40 text-blue-300' :
                      qualityScore.score >= 50 ? 'bg-slate-500/20 border-slate-500/40 text-slate-300' :
                      qualityScore.score > 0 ? 'bg-red-500/20 border-red-500/40 text-red-300' :
                      'bg-red-500/30 border-red-500/50 text-red-200'
                    }`}>
                      <div className="text-xs uppercase tracking-wider mb-0.5">Quality</div>
                      <div className="text-sm">{qualityScore.label}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Last Updated */}
            {avatar.updatedAt !== avatar.createdAt && (
              <div className="p-4 bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-xl border border-slate-700/30 shadow-md md:col-span-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Last Updated</span>
                  <time dateTime={avatar.updatedAt} className="text-sm text-slate-200 font-medium">
                    {formatDate(avatar.updatedAt)}
                  </time>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Generation Quality */}
      {qualityScore && (
        <div className="relative p-6 sm:p-8 bg-gradient-to-br from-purple-500/15 via-purple-500/10 to-pink-500/15 backdrop-blur-xl border-2 border-purple-500/30 rounded-2xl shadow-xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-transparent to-pink-500/5" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2.5 bg-gradient-to-br from-purple-500/30 to-pink-500/30 rounded-xl border border-purple-500/40">
                <Sparkles className="w-5 h-5 text-purple-200" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white mb-1">Generation Quality</h2>
                <p className="text-xs text-purple-300/70 uppercase tracking-wider font-semibold">Performance Metrics</p>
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
              <div className="relative w-full bg-slate-800/60 rounded-full h-3 overflow-hidden shadow-inner">
                <div 
                  className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 transition-all duration-700 shadow-lg shadow-purple-500/50"
                  style={{ width: `${qualityScore.score}%` }}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-sm text-purple-300/80 font-semibold">{qualityScore.label} generation quality</p>
                <div className={`px-3 py-1 rounded-lg text-xs font-bold ${
                  qualityScore.score >= 90 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                  qualityScore.score >= 80 ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40' :
                  qualityScore.score >= 50 ? 'bg-slate-500/20 text-slate-300 border border-slate-500/40' :
                  qualityScore.score > 0 ? 'bg-red-500/20 text-red-300 border border-red-500/40' :
                  'bg-red-500/30 text-red-200 border-2 border-red-500/50'
                }`}>
                  {qualityScore.label}
                </div>
              </div>
              
              {/* Quality Factors Breakdown */}
              {qualityScore.factors && (
                <div className="pt-4 mt-4 border-t border-purple-500/20">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Quality Factors</div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    {qualityScore.factors.processingTime && (
                      <div className="p-2 bg-slate-800/40 rounded-lg">
                        <div className="text-slate-500 mb-1">Processing Time</div>
                        <div className="text-white font-semibold">
                          {qualityScore.factors.processingTime < 1000 
                            ? `${qualityScore.factors.processingTime}ms` 
                            : `${(qualityScore.factors.processingTime / 1000).toFixed(1)}s`}
                        </div>
                      </div>
                    )}
                    {qualityScore.factors.styleComplexity !== undefined && (
                      <div className="p-2 bg-slate-800/40 rounded-lg">
                        <div className="text-slate-500 mb-1">Style Complexity</div>
                        <div className="text-white font-semibold">
                          {qualityScore.factors.styleComplexity < 0.5 ? 'Simple' :
                           qualityScore.factors.styleComplexity < 0.7 ? 'Medium' :
                           qualityScore.factors.styleComplexity < 0.85 ? 'Complex' : 'Very Complex'}
                        </div>
                      </div>
                    )}
                    {qualityScore.factors.baseScore !== undefined && (
                      <div className="p-2 bg-slate-800/40 rounded-lg">
                        <div className="text-slate-500 mb-1">Base Score</div>
                        <div className="text-white font-semibold">{qualityScore.factors.baseScore}</div>
                      </div>
                    )}
                    {qualityScore.factors.adjustments && (
                      <div className="p-2 bg-slate-800/40 rounded-lg">
                        <div className="text-slate-500 mb-1">Adjustments</div>
                        <div className="text-white font-semibold">
                          {qualityScore.factors.adjustments.complexityBonus ? `+${qualityScore.factors.adjustments.complexityBonus}` :
                           qualityScore.factors.adjustments.statusPenalty ? `${qualityScore.factors.adjustments.statusPenalty}` :
                           qualityScore.factors.adjustments.errorPenalty ? `${qualityScore.factors.adjustments.errorPenalty}` :
                           'None'}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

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
    </div>
  );
};

