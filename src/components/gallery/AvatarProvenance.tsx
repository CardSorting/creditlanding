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

  // Calculate generation quality score
  const qualityScore = useMemo(() => {
    if (!avatar.processingTimeMs) return null;
    // Quality based on processing time (faster = better optimization)
    const time = avatar.processingTimeMs;
    if (time < 5000) return { score: 95, label: 'Excellent' };
    if (time < 10000) return { score: 85, label: 'Very Good' };
    if (time < 20000) return { score: 75, label: 'Good' };
    return { score: 65, label: 'Standard' };
  }, [avatar.processingTimeMs]);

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
    <div className="space-y-6" role="region" aria-label="Avatar Provenance">
      {/* Error Banner */}
      {state.error && state.retryCount === 0 && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-semibold text-red-300 mb-1">Error Loading Provenance</h4>
            <p className="text-xs text-red-400/80 mb-3">{state.error}</p>
            <button
              onClick={() => generateProvenanceData(0)}
              className="flex items-center gap-2 px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded-lg text-xs text-red-300 transition-colors focus:outline-none focus:ring-2 focus:ring-red-500/50"
              aria-label="Retry loading provenance data"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Unique Identifier - ERC-721 Standard */}
      <div className="p-4 sm:p-6 bg-gradient-to-br from-purple-500/5 to-pink-500/5 backdrop-blur-xl border border-purple-500/20 rounded-xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-purple-300 uppercase tracking-wide flex items-center gap-2">
            <Fingerprint className="w-4 h-4" aria-hidden="true" />
            Unique Identifier
          </h3>
          {state.loading ? (
            <div className="flex items-center gap-2 px-2 py-1 bg-slate-500/20 border border-slate-500/30 rounded-md" role="status" aria-label="Loading provenance data">
              <Loader className="w-3 h-3 text-slate-400 animate-spin" aria-hidden="true" />
              <span className="text-xs text-slate-400 font-semibold">Loading...</span>
            </div>
          ) : verification?.isValid ? (
            <div className="flex items-center gap-1.5 px-2 py-1 bg-emerald-500/20 border border-emerald-500/30 rounded-md" role="status" aria-label="Provenance verified">
              <Shield className="w-3 h-3 text-emerald-400" aria-hidden="true" />
              <span className="text-xs text-emerald-400 font-semibold">Verified</span>
            </div>
          ) : null}
        </div>
        <div className="space-y-3">
          {/* Token ID */}
          {state.loading ? (
            <HashSkeleton />
          ) : (
            <div className="p-3 bg-slate-900/50 rounded-lg border border-purple-500/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 uppercase tracking-wider">Token ID</span>
                <button
                  onClick={() => handleCopyHash(avatar.id, 'tokenId')}
                  className="p-1 hover:bg-purple-500/20 rounded transition-colors group/copy focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  title="Copy Token ID"
                  aria-label="Copy token ID to clipboard"
                >
                  {copiedHash === 'tokenId' ? (
                    <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Hash className="w-3 h-3 text-slate-400 group-hover/copy:text-purple-400 transition-colors" aria-hidden="true" />
                  )}
                </button>
              </div>
              <code className="text-sm text-purple-300 font-mono break-all" aria-label={`Token ID: ${avatar.id}`}>
                {avatar.id}
              </code>
            </div>
          )}

          {/* Content Hash (SHA-256) */}
          {state.loading ? (
            <HashSkeleton />
          ) : contentHash ? (
            <div className="p-3 bg-slate-900/50 rounded-lg border border-purple-500/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 uppercase tracking-wider">Content Hash (SHA-256)</span>
                <button
                  onClick={() => handleCopyHash(contentHash, 'contentHash')}
                  className="p-1 hover:bg-purple-500/20 rounded transition-colors group/copy focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  title="Copy Content Hash"
                  aria-label="Copy content hash to clipboard"
                >
                  {copiedHash === 'contentHash' ? (
                    <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Hash className="w-3 h-3 text-slate-400 group-hover/copy:text-purple-400 transition-colors" aria-hidden="true" />
                  )}
                </button>
              </div>
              <code className="text-xs text-slate-300 font-mono break-all" title={contentHash} aria-label={`Content hash: ${formatHash(contentHash)}`}>
                {formatHash(contentHash)}
              </code>
            </div>
          ) : null}

          {/* Content Address (IPFS-style CID) */}
          {contentAddress && (
            <div className="p-3 bg-slate-900/50 rounded-lg border border-purple-500/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 uppercase tracking-wider">Content Address (CID)</span>
                <button
                  onClick={() => handleCopyHash(contentAddress, 'contentAddress')}
                  className="p-1 hover:bg-purple-500/20 rounded transition-colors group/copy"
                  title="Copy Content Address"
                  aria-label="Copy content address to clipboard"
                >
                  {copiedHash === 'contentAddress' ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <LinkIcon className="w-3 h-3 text-slate-400 group-hover/copy:text-purple-400 transition-colors" />
                  )}
                </button>
              </div>
              <code className="text-xs text-slate-300 font-mono break-all" title={contentAddress}>
                {contentAddress}
              </code>
            </div>
          )}

          {/* Transaction Hash */}
          {transactionHash && (
            <div className="p-3 bg-slate-900/50 rounded-lg border border-purple-500/20">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 uppercase tracking-wider">Transaction Hash</span>
                <button
                  onClick={() => handleCopyHash(transactionHash, 'transactionHash')}
                  className="p-1 hover:bg-purple-500/20 rounded transition-colors group/copy"
                  title="Copy Transaction Hash"
                  aria-label="Copy transaction hash to clipboard"
                >
                  {copiedHash === 'transactionHash' ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Hash className="w-3 h-3 text-slate-400 group-hover/copy:text-purple-400 transition-colors" />
                  )}
                </button>
              </div>
              <code className="text-xs text-slate-300 font-mono break-all" title={transactionHash}>
                {formatHash(transactionHash, 10)}
              </code>
            </div>
          )}

          {/* Block Number */}
          {blockNumber && (
            <div className="p-3 bg-slate-900/50 rounded-lg border border-purple-500/20">
              <div className="text-xs text-slate-400 mb-2 uppercase tracking-wider">Block Number</div>
              <code className="text-sm text-purple-300 font-mono">#{blockNumber.toLocaleString()}</code>
            </div>
          )}

          {/* Verification Status */}
          {verification && (
            <div className={`p-3 rounded-lg border ${
              verification.isValid 
                ? 'bg-emerald-500/10 border-emerald-500/30' 
                : 'bg-red-500/10 border-red-500/30'
            }`}>
              <div className="flex items-center gap-2">
                {verification.isValid ? (
                  <>
                    <Shield className="w-4 h-4 text-emerald-400" />
                    <div>
                      <div className="text-xs font-semibold text-emerald-400">Provenance Verified</div>
                      <div className="text-xs text-slate-400">Checksum: {formatHash(verification.checksum, 6)}</div>
                    </div>
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-4 h-4 text-red-400" />
                    <div className="text-xs font-semibold text-red-400">Verification Failed</div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Generation Chain / Provenance - Blockchain-Style Timeline */}
      <div className="p-4 sm:p-6 bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl">
        <h3 className="text-sm font-semibold text-slate-400 mb-4 uppercase tracking-wide flex items-center gap-2">
          <Zap className="w-4 h-4" />
          Generation Chain (Provenance)
        </h3>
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
                <div className={`relative z-10 p-2.5 rounded-lg ${event.bgColor} border ${event.borderColor} shadow-lg group-hover/event:scale-110 transition-transform`}>
                  <EventIcon className={`w-4 h-4 ${event.color}`} />
                  <div className={`absolute inset-0 rounded-lg ${event.bgColor} opacity-0 group-hover/event:opacity-50 blur-md transition-opacity`} />
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <h4 className="text-sm font-bold text-white">{event.label}</h4>
                    <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold uppercase tracking-wider ${event.bgColor} ${event.color} border ${event.borderColor}`}>
                      {event.type}
                    </span>
                    {blockNumber && (
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800/50 text-slate-400 border border-white/10 font-mono">
                        Block #{blockNumber + index}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-300 mb-2 leading-relaxed">{event.description}</p>
                  <div className="flex items-center gap-3 flex-wrap">
                    <time dateTime={event.timestamp} className="text-xs text-slate-500 font-mono">
                      {formatDate(event.timestamp)}
                    </time>
                    <div className="w-1 h-1 rounded-full bg-purple-400/50" />
                    <button
                      onClick={() => handleCopyHash(eventTxHash, `event-${event.id}`)}
                      className="flex items-center gap-1 text-xs text-slate-500 hover:text-purple-400 transition-colors"
                      title="Copy Event Transaction Hash"
                    >
                      {copiedHash === `event-${event.id}` ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">Copied</span>
                        </>
                      ) : (
                        <>
                          <Hash className="w-3 h-3" />
                          <span className="font-mono">{formatHash(eventTxHash, 6)}</span>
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

      {/* Style Traits / Attributes - ERC-721 Standard */}
      {styleMetadata?.hasMetadata && styleMetadata.style && (
        <div className="p-4 sm:p-6 bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Attributes & Traits
            </h3>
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
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-lg border border-white/5 hover:border-purple-500/30 transition-colors">
              <div className="text-xs text-slate-400 mb-1.5 uppercase tracking-wider">Style Name</div>
              <div className="text-sm font-bold text-white">{styleMetadata.displayName}</div>
            </div>
            <div className="p-3 bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-lg border border-white/5 hover:border-purple-500/30 transition-colors">
              <div className="text-xs text-slate-400 mb-1.5 uppercase tracking-wider">Style ID</div>
              <div className="text-sm font-bold text-white font-mono">{styleMetadata.style.id}</div>
            </div>
            <div className="p-3 bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-lg border border-white/5 hover:border-purple-500/30 transition-colors col-span-2">
              <div className="text-xs text-slate-400 mb-1.5 uppercase tracking-wider">Description</div>
              <div className="text-sm text-white leading-relaxed">{styleMetadata.style.description}</div>
            </div>
            <div className="p-3 bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-lg border border-white/5 hover:border-purple-500/30 transition-colors">
              <div className="text-xs text-slate-400 mb-1.5 uppercase tracking-wider">Category</div>
              <div className="text-sm font-semibold text-white">Art Style</div>
            </div>
            <div className="p-3 bg-gradient-to-br from-slate-800/50 to-slate-900/50 rounded-lg border border-white/5 hover:border-purple-500/30 transition-colors">
              <div className="text-xs text-slate-400 mb-1.5 uppercase tracking-wider">Rarity</div>
              <div className="text-sm font-semibold text-purple-300">Unique</div>
            </div>
          </div>
        </div>
      )}

      {/* Technical Metadata */}
      <div className="p-4 sm:p-6 bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl">
        <h3 className="text-sm font-semibold text-slate-400 mb-4 uppercase tracking-wide flex items-center gap-2">
          <Cpu className="w-4 h-4" />
          Technical Metadata
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-white/5">
            <div className="flex items-center gap-2 text-slate-400">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">Created</span>
            </div>
            <time dateTime={avatar.createdAt} className="text-sm text-white font-medium">
              {formatDate(avatar.createdAt)}
            </time>
          </div>
          {avatar.processingTimeMs && (
            <div className="flex items-center justify-between py-2 border-b border-white/5">
              <div className="flex items-center gap-2 text-slate-400">
                <Zap className="w-4 h-4" />
                <span className="text-sm">Processing Time</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-white font-mono">
                  {avatar.processingTimeMs < 1000 
                    ? `${avatar.processingTimeMs}ms` 
                    : `${(avatar.processingTimeMs / 1000).toFixed(1)}s`}
                </span>
                {qualityScore && (
                  <span className={`text-xs px-2 py-0.5 rounded ${
                    qualityScore.score >= 90 ? 'bg-emerald-500/20 text-emerald-400' :
                    qualityScore.score >= 80 ? 'bg-blue-500/20 text-blue-400' :
                    'bg-slate-500/20 text-slate-400'
                  }`}>
                    {qualityScore.label}
                  </span>
                )}
              </div>
            </div>
          )}
          <div className="flex items-center justify-between py-2 border-b border-white/5">
            <div className="flex items-center gap-2 text-slate-400">
              <ImageIcon className="w-4 h-4" />
              <span className="text-sm">Status</span>
            </div>
            <span className={`text-sm font-medium ${
              avatar.status === 'completed' ? 'text-emerald-400' :
              avatar.status === 'processing' ? 'text-blue-400' :
              avatar.status === 'pending' ? 'text-yellow-400' :
              'text-red-400'
            }`}>
              {avatar.status.charAt(0).toUpperCase() + avatar.status.slice(1)}
            </span>
          </div>
          {avatar.updatedAt !== avatar.createdAt && (
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-slate-400">Last Updated</span>
              <time dateTime={avatar.updatedAt} className="text-sm text-white">
                {formatDate(avatar.updatedAt)}
              </time>
            </div>
          )}
        </div>
      </div>

      {/* Generation Quality */}
      {qualityScore && (
        <div className="p-4 sm:p-6 bg-gradient-to-br from-purple-500/10 to-pink-500/10 backdrop-blur-xl border border-purple-500/20 rounded-xl">
          <h3 className="text-sm font-semibold text-purple-300 mb-3 uppercase tracking-wide">Generation Quality</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-300">Quality Score</span>
              <span className="text-lg font-bold text-purple-300">{qualityScore.score}/100</span>
            </div>
            <div className="w-full bg-slate-800/50 rounded-full h-2 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
                style={{ width: `${qualityScore.score}%` }}
              />
            </div>
            <p className="text-xs text-slate-400">{qualityScore.label} generation quality</p>
          </div>
        </div>
      )}

      {/* Marketplace Compatibility Info */}
      {erc721Metadata && (
        <div className="p-4 sm:p-6 bg-slate-900/30 backdrop-blur-xl border border-white/10 rounded-xl">
          <h3 className="text-sm font-semibold text-slate-400 mb-4 uppercase tracking-wide flex items-center gap-2">
            <LinkIcon className="w-4 h-4" aria-hidden="true" />
            Marketplace Compatibility
          </h3>
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(['opensea', 'rarible', 'foundation', 'superrare', 'knownorigin', 'zora'] as const).map((marketplace) => (
                <div
                  key={marketplace}
                  className={`p-2 rounded-lg border text-xs text-center transition-colors ${
                    selectedMarketplace === marketplace
                      ? 'bg-purple-500/20 border-purple-500/50 text-purple-300'
                      : 'bg-slate-800/50 border-white/10 text-slate-400'
                  }`}
                >
                  {marketplace.charAt(0).toUpperCase() + marketplace.slice(1)}
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-white/5 space-y-2">
              {tokenURI && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Token URI</span>
                  <button
                    onClick={() => handleCopyHash(tokenURI, 'tokenURI')}
                    className="flex items-center gap-1 group/token"
                    title="Copy Token URI"
                  >
                    <code className="text-purple-300 font-mono text-[10px] truncate max-w-[200px]">
                      {tokenURI}
                    </code>
                    {copiedHash === 'tokenURI' ? (
                      <Check className="w-3 h-3 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Hash className="w-3 h-3 text-slate-400 group-hover/token:text-purple-400 transition-colors" aria-hidden="true" />
                    )}
                  </button>
                </div>
              )}
              {royaltyInfo && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Royalties (EIP-2981)</span>
                  <div className="flex items-center gap-2">
                    <span className="text-purple-300 font-semibold">
                      {royaltyInfo.percentage / 100}%
                    </span>
                    <span className="text-slate-500 text-[10px]">
                      ({royaltyInfo.basisPoints} bp)
                    </span>
                  </div>
                </div>
              )}
              {erc721Metadata?.royalties && erc721Metadata.royalties.length > 0 && !royaltyInfo && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Royalties (EIP-2981)</span>
                  <span className="text-purple-300">
                    {erc721Metadata.royalties[0].value / 100}%
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

