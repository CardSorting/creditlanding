/**
 * Empty state component for gallery when no designs are found
 */

'use client';

import { 
  Filter, 
  Sparkles, 
  Palette,
  ArrowRight,
  Grid3x3,
  Wand2,
  Layers,
  Zap
} from 'lucide-react';

interface EmptyStateProps {
  filter: 'all' | 'alpha' | 'beta';
  onCreateClick: () => void;
  onViewAllClick?: () => void;
}

export const EmptyState = ({ 
  filter, 
  onCreateClick,
  onViewAllClick
}: EmptyStateProps) => {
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
            onClick={onCreateClick}
            className="group relative px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-500 to-fuchsia-500 hover:from-indigo-600 hover:to-fuchsia-600 text-white font-semibold transition-all flex items-center gap-2 shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-105 active:scale-100"
          >
            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-400 to-fuchsia-400 opacity-0 group-hover:opacity-20 blur-xl transition-opacity"></div>
            <Sparkles className="w-5 h-5 relative z-10 group-hover:rotate-12 transition-transform" />
            <span className="relative z-10">
              {isFiltered ? `Create ${filter === 'alpha' ? 'Alpha' : 'Beta'} Variant` : 'Create Your First Design'}
            </span>
            <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1 transition-transform" />
          </button>
          
          {isFiltered && onViewAllClick && (
            <button
              onClick={onViewAllClick}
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

