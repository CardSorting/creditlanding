import { useState, useEffect, useRef, MouseEvent } from 'react';
import { 
  Grid3x3, 
  Filter, 
  Trash2, 
  Download, 
  Sparkles, 
  Image as ImageIcon,
  ArrowLeft,
  RefreshCw,
  XCircle,
  Layers,
  Zap,
  Wand2,
  Palette,
  ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getMyDesigns, getMyDesignStats, deleteUserDesign, UserDesign, UserDesignStats } from '../services/userDesigns';

// Skeleton Card Component
const SkeletonCard = ({ index }: { index: number }) => {
  return (
    <div 
      className="animate-materialize"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-black/80 border border-white/10 bg-slate-900 aspect-[4/3] w-full">
        {/* Placeholder content with gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-800/50 via-slate-800/30 to-slate-900/50">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-20 h-20 rounded-full bg-slate-700/30 border-2 border-slate-700/50"></div>
          </div>
        </div>
        
        {/* Shimmer overlay */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"></div>
        </div>
        
        {/* Variant badge skeleton */}
        <div className="absolute top-3 left-3 z-50 w-16 h-6 rounded-lg bg-slate-800/70 border border-slate-700/50 backdrop-blur-sm overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer"></div>
        </div>
      </div>
      
      {/* Card info skeleton */}
      <div className="mt-4 space-y-2">
        <div className="relative h-5 w-3/4 rounded bg-slate-800/50 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"></div>
        </div>
        <div className="relative h-3 w-1/2 rounded bg-slate-800/30 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer"></div>
        </div>
      </div>
    </div>
  );
};

// Empty State Component
const EmptyState = ({ 
  filter, 
  navigate 
}: { 
  filter: 'all' | 'alpha' | 'beta';
  navigate: (path: string) => void;
}) => {
  const isFiltered = filter !== 'all';
  
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      {/* Animated Background Elements */}
      <div className="relative w-full max-w-2xl mb-12">
        {/* Floating orbs */}
        <div className="absolute top-0 left-1/4 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-0 right-1/4 w-40 h-40 bg-fuchsia-500/10 rounded-full blur-3xl animate-float-delayed"></div>
        
        {/* Main Illustration Container */}
        <div className="relative z-10 flex flex-col items-center">
          {/* Icon Container with animated glow */}
          <div className="relative mb-8">
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-fuchsia-500/20 rounded-full blur-2xl animate-pulse-slow"></div>
            <div className="relative p-8 bg-slate-900/50 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl">
              <div className="relative">
                {isFiltered ? (
                  <Filter className="w-24 h-24 text-slate-600" />
                ) : (
                  <div className="relative">
                    <Palette className="w-24 h-24 text-slate-600 animate-pulse-slow" />
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-indigo-500/30 rounded-full flex items-center justify-center animate-bounce">
                      <Sparkles className="w-4 h-4 text-indigo-400" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Decorative Elements */}
          <div className="absolute top-20 left-10 w-2 h-2 bg-indigo-400 rounded-full animate-ping"></div>
          <div className="absolute bottom-20 right-10 w-2 h-2 bg-fuchsia-400 rounded-full animate-ping" style={{ animationDelay: '1s' }}></div>
        </div>
      </div>

      {/* Content */}
      <div className="text-center max-w-lg space-y-6">
        <div className="space-y-3">
          <h2 className="text-4xl sm:text-5xl font-display font-bold text-white">
            {isFiltered ? (
              <>
                No <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-fuchsia-400">
                  {filter === 'alpha' ? 'Alpha' : 'Beta'}
                </span> Variants Yet
              </>
            ) : (
              <>
                Your Gallery is <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-fuchsia-400">
                  Empty
                </span>
              </>
            )}
          </h2>
          
          <p className="text-lg text-slate-400 leading-relaxed">
            {isFiltered ? (
              <>
                You haven't created any <span className="text-indigo-300 font-medium">{filter}</span> variants yet. 
                Start designing to see your creations here!
              </>
            ) : (
              <>
                Transform your ideas into stunning designs with our AI-powered Nano Designer. 
                Create your first masterpiece and watch your gallery come to life.
              </>
            )}
          </p>
        </div>

        {/* Feature Highlights */}
        {!isFiltered && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
            <div className="p-4 bg-slate-900/30 backdrop-blur-sm rounded-xl border border-white/5 hover:border-indigo-500/30 transition-all group">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-indigo-500/20 mb-3 mx-auto group-hover:bg-indigo-500/30 transition-colors">
                <Wand2 className="w-5 h-5 text-indigo-400" />
              </div>
              <h4 className="text-sm font-semibold text-white mb-1">AI-Powered</h4>
              <p className="text-xs text-slate-400">Smart design generation</p>
            </div>
            <div className="p-4 bg-slate-900/30 backdrop-blur-sm rounded-xl border border-white/5 hover:border-fuchsia-500/30 transition-all group">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-fuchsia-500/20 mb-3 mx-auto group-hover:bg-fuchsia-500/30 transition-colors">
                <Layers className="w-5 h-5 text-fuchsia-400" />
              </div>
              <h4 className="text-sm font-semibold text-white mb-1">Dual Variants</h4>
              <p className="text-xs text-slate-400">Alpha & Beta styles</p>
            </div>
            <div className="p-4 bg-slate-900/30 backdrop-blur-sm rounded-xl border border-white/5 hover:border-cyan-500/30 transition-all group">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-cyan-500/20 mb-3 mx-auto group-hover:bg-cyan-500/30 transition-colors">
                <Zap className="w-5 h-5 text-cyan-400" />
              </div>
              <h4 className="text-sm font-semibold text-white mb-1">Instant Results</h4>
              <p className="text-xs text-slate-400">Fast generation</p>
            </div>
          </div>
        )}

        {/* Call to Action */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => navigate('/designer')}
            className="group relative px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 hover:from-indigo-600 hover:to-fuchsia-600 text-white font-semibold transition-all flex items-center gap-2 shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-105 active:scale-100"
          >
            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-400 to-fuchsia-400 opacity-0 group-hover:opacity-20 blur-xl transition-opacity"></div>
            <Sparkles className="w-5 h-5 relative z-10 group-hover:rotate-12 transition-transform" />
            <span className="relative z-10">
              {isFiltered ? `Create ${filter === 'alpha' ? 'Alpha' : 'Beta'} Variant` : 'Create Your First Design'}
            </span>
            <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
          </button>
          
          {isFiltered && (
            <button
              onClick={() => navigate('/gallery')}
              className="px-6 py-4 rounded-xl bg-slate-900/50 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white font-medium transition-all flex items-center gap-2 backdrop-blur-sm"
            >
              <Grid3x3 className="w-4 h-4" />
              View All Designs
            </button>
          )}
        </div>

        {/* Additional Help Text */}
        {!isFiltered && (
          <p className="text-sm text-slate-500 pt-4">
            💡 Tip: Upload your design and let AI create stunning variants automatically
          </p>
        )}
      </div>
    </div>
  );
};

// Skeleton Stats Card Component
const SkeletonStatsCard = ({ delay = 0 }: { delay?: number }) => {
  return (
    <div 
      className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 animate-materialize"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-center gap-3 mb-2">
        <div className="relative p-2 bg-slate-800/50 rounded-lg w-9 h-9 overflow-hidden">
          <div className="w-5 h-5 rounded bg-slate-700/50"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"></div>
        </div>
        <div className="flex-1 space-y-2">
          <div className="relative h-4 w-24 rounded bg-slate-800/50 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"></div>
          </div>
          <div className="relative h-8 w-16 rounded bg-slate-800/30 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Tilt Card Component (similar to CardDesigner)
const DesignCard = ({ 
  design, 
  index,
  onDelete,
  isDeleting
}: { 
  design: UserDesign;
  index: number;
  onDelete: () => void;
  isDeleting: boolean;
}) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleCardMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -10;
    const rotateY = ((x - centerX) / centerX) * 10;
    
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleCardMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = design.image_data_url;
    link.download = `${design.name}-${design.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  return (
    <div 
      className="group/card animate-materialize" 
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div 
        ref={cardRef}
        onMouseMove={handleCardMouseMove}
        onMouseLeave={handleCardMouseLeave}
        className="relative preserve-3d transition-transform duration-200 ease-out will-change-transform"
        style={{ 
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        {/* Ambient Glow */}
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-fuchsia-500 rounded-2xl blur-2xl opacity-0 group-hover/card:opacity-20 transition-opacity duration-500 translate-z-[-20px]"></div>
        
        {/* Card */}
        <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-black/80 border border-white/10 bg-slate-900 aspect-[4/3] w-full">
          {/* Glossy Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-500 z-20 pointer-events-none"></div>
          
          <img 
            src={design.image_data_url} 
            alt={design.name} 
            className="w-full h-full object-cover relative z-10" 
          />
          
          {/* Holographic Foil Layer */}
          <div 
            className="absolute inset-0 pointer-events-none z-30 mix-blend-color-dodge opacity-20 transition-opacity duration-300"
            style={{
              background: `linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.3) ${40 + tilt.y}%, rgba(165, 180, 252, 0.4) ${50 + tilt.y}%, transparent 80%)`,
            }}
          ></div>

          {/* Actions Overlay */}
          <div className="absolute inset-0 z-40 opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 bg-black/40 backdrop-blur-sm flex items-center justify-center gap-3">
            <button
              onClick={handleDownload}
              className="p-3 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-white transition-all hover:scale-110 backdrop-blur-md"
              title="Download"
            >
              <Download className="w-5 h-5" />
            </button>
            <button
              onClick={onDelete}
              disabled={isDeleting}
              className="p-3 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded-xl text-red-300 transition-all hover:scale-110 backdrop-blur-md disabled:opacity-50 disabled:cursor-not-allowed"
              title="Delete"
            >
              {isDeleting ? (
                <RefreshCw className="w-5 h-5 animate-spin" />
              ) : (
                <Trash2 className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Variant Badge */}
          <div className={`absolute top-3 left-3 z-50 px-2 py-1 rounded-lg text-xs font-bold backdrop-blur-md ${
            design.variant_type === 'alpha' 
              ? 'bg-indigo-500/30 border border-indigo-400/50 text-indigo-200' 
              : 'bg-fuchsia-500/30 border border-fuchsia-400/50 text-fuchsia-200'
          }`}>
            {design.variant_type.toUpperCase()}
          </div>
        </div>
      </div>
      
      {/* Card Info */}
      <div className="mt-4 space-y-2">
        <h3 className="text-lg font-display font-bold text-white truncate">
          {design.name}
        </h3>
        <p className="text-xs text-slate-400">
          {formatDate(design.created_at)}
        </p>
      </div>
    </div>
  );
};

export default function PersonalGallery() {
  const { isAuth } = useAuth();
  const navigate = useNavigate();
  const [designs, setDesigns] = useState<UserDesign[]>([]);
  const [stats, setStats] = useState<UserDesignStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'alpha' | 'beta'>('all');
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());
  const [filterLoading, setFilterLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  useEffect(() => {
    if (!isAuth) {
      navigate('/signin');
      return;
    }
    loadDesigns(!isInitialLoad);
    if (isInitialLoad) {
      loadStats();
      setIsInitialLoad(false);
    }
  }, [isAuth, filter]);

  const loadDesigns = async (isFilterChange = false) => {
    try {
      if (isFilterChange) {
        setFilterLoading(true);
      } else {
        setLoading(true);
      }
      setError(null);
      const result = await getMyDesigns({
        variantType: filter === 'all' ? undefined : filter,
        limit: 100,
      });
      setDesigns(result.designs);
    } catch (err: any) {
      console.error('Failed to load designs:', err);
      setError(err.message || 'Failed to load your designs');
    } finally {
      if (isFilterChange) {
        setFilterLoading(false);
      } else {
        setLoading(false);
      }
    }
  };

  const loadStats = async () => {
    try {
      const statsData = await getMyDesignStats();
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load stats:', err);
    }
  };

  const handleDelete = async (designId: string) => {
    if (!confirm('Are you sure you want to delete this design?')) {
      return;
    }

    setDeletingIds(prev => new Set(prev).add(designId));
    try {
      await deleteUserDesign(designId);
      setDesigns(prev => prev.filter(d => d.id !== designId));
      await loadStats(); // Refresh stats
    } catch (err: any) {
      console.error('Failed to delete design:', err);
      setError(err.message || 'Failed to delete design');
    } finally {
      setDeletingIds(prev => {
        const next = new Set(prev);
        next.delete(designId);
        return next;
      });
    }
  };

  const filteredDesigns = designs;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans relative overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute inset-0 bg-grid-white bg-[size:60px_60px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)] opacity-20"></div>
        <div className="absolute top-[-20%] left-[-10%] w-[70vw] h-[70vw] bg-indigo-600/10 rounded-full blur-[120px] animate-float mix-blend-screen" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[70vw] h-[70vw] bg-fuchsia-600/10 rounded-full blur-[120px] animate-float-delayed mix-blend-screen" />
      </div>

      {/* Header */}
      <header className="border-b border-white/5 bg-slate-950/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/')}
              className="p-2 rounded-xl bg-slate-900/50 hover:bg-slate-800/50 border border-white/10 hover:border-indigo-500/50 transition-all group"
            >
              <ArrowLeft className="w-5 h-5 text-slate-400 group-hover:text-indigo-400 transition-colors" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="relative p-2.5 rounded-xl bg-slate-900/50 shadow-lg overflow-hidden border border-white/10">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 to-violet-600 opacity-20"></div>
                <Grid3x3 className="w-5 h-5 text-indigo-400 relative z-10" />
              </div>
              <h1 className="text-xl font-display font-bold tracking-tight text-white">
                My <span className="text-indigo-400">Gallery</span>
              </h1>
            </div>
          </div>
          <button
            onClick={() => navigate('/designer')}
            className="px-4 py-2 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 hover:text-indigo-200 font-medium transition-all flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            Create New
          </button>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Stats Section */}
        {loading && !stats ? (
          <div className="mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <SkeletonStatsCard delay={0} />
            <SkeletonStatsCard delay={50} />
            <SkeletonStatsCard delay={100} />
          </div>
        ) : stats ? (
          <div className="mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 animate-materialize">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-indigo-500/20 rounded-lg">
                  <ImageIcon className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Total Designs</p>
                  <p className="text-2xl font-bold text-white">{stats.totalDesigns}</p>
                </div>
              </div>
            </div>
            <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 animate-materialize" style={{ animationDelay: '50ms' }}>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-indigo-500/20 rounded-lg">
                  <Layers className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Alpha Variants</p>
                  <p className="text-2xl font-bold text-white">{stats.alphaCount}</p>
                </div>
              </div>
            </div>
            <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 animate-materialize" style={{ animationDelay: '100ms' }}>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-fuchsia-500/20 rounded-lg">
                  <Zap className="w-5 h-5 text-fuchsia-400" />
                </div>
                <div>
                  <p className="text-sm text-slate-400">Beta Variants</p>
                  <p className="text-2xl font-bold text-white">{stats.betaCount}</p>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Filters */}
        <div className="mb-8 flex items-center gap-4">
          <Filter className="w-5 h-5 text-slate-400" />
          <div className="flex gap-2">
            {(['all', 'alpha', 'beta'] as const).map((filterType) => (
              <button
                key={filterType}
                onClick={() => setFilter(filterType)}
                className={`px-4 py-2 rounded-xl font-medium transition-all capitalize ${
                  filter === filterType
                    ? 'bg-indigo-500/20 border border-indigo-500/50 text-indigo-300'
                    : 'bg-slate-900/50 border border-white/10 text-slate-400 hover:bg-slate-800/50 hover:text-white'
                }`}
              >
                {filterType}
              </button>
            ))}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-8 p-6 bg-red-500/5 border border-red-500/20 backdrop-blur-xl rounded-2xl flex items-start gap-4 animate-in slide-in-from-top-2 fade-in duration-300 shadow-lg shadow-red-500/10">
            <div className="p-2 bg-red-500/10 rounded-lg shrink-0 border border-red-500/20">
              <XCircle className="w-5 h-5 text-red-400" />
            </div>
            <div className="flex-1">
              <h4 className="text-red-300 font-bold mb-2 font-display">Something went wrong</h4>
              <p className="text-red-400/80 text-sm leading-relaxed mb-3">{error}</p>
              <button
                onClick={() => {
                  setError(null);
                  loadDesigns();
                }}
                className="text-xs text-red-300 hover:text-red-200 font-medium flex items-center gap-1 transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="space-y-6">
            {/* Loading header */}
            <div className="flex items-center justify-between mb-4">
              <div className="h-6 w-32 rounded bg-slate-800/50 animate-pulse"></div>
              <div className="h-10 w-24 rounded-xl bg-slate-800/50 animate-pulse"></div>
            </div>
            
            {/* Skeleton grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, index) => (
                <SkeletonCard key={index} index={index} />
              ))}
            </div>
          </div>
        ) : filteredDesigns.length === 0 ? (
          <EmptyState filter={filter} navigate={navigate} />
        ) : filterLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: Math.min(filteredDesigns.length || 4, 8) }).map((_, index) => (
              <SkeletonCard key={`skeleton-${index}`} index={index} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredDesigns.map((design, index) => (
              <DesignCard
                key={design.id}
                design={design}
                index={index}
                onDelete={() => handleDelete(design.id)}
                isDeleting={deletingIds.has(design.id)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

