'use client';

import Link from 'next/link';
import { Clock, X, BookOpenCheck } from 'lucide-react';
import { getRecentlyViewed, clearRecentlyViewed, RecentlyViewedArticle } from '../utils/knowledgeBase';
import { KnowledgeBaseArticle } from '../services/knowledgeBase';

interface RecentlyViewedArticlesProps {
  articles: KnowledgeBaseArticle[];
  className?: string;
}

export function RecentlyViewedArticles({ articles, className = '' }: RecentlyViewedArticlesProps) {
  const recentlyViewed = getRecentlyViewed(5);
  
  if (recentlyViewed.length === 0) {
    return null;
  }

  const getArticle = (viewed: RecentlyViewedArticle): KnowledgeBaseArticle | null => {
    return articles.find(a => a.id === viewed.articleId) || null;
  };

  const formatTimeAgo = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={`rounded-2xl bg-slate-900/70 p-6 ring-1 ring-white/10 backdrop-blur ${className}`}>
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-indigo-500/20 p-2 border border-indigo-400/30">
            <Clock className="h-5 w-5 text-indigo-300" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Recently Viewed</h3>
            <p className="text-xs text-slate-400 mt-0.5">Continue where you left off</p>
          </div>
        </div>
        {recentlyViewed.length > 0 && (
          <button
            onClick={clearRecentlyViewed}
            className="text-xs text-slate-500 hover:text-slate-300 transition flex items-center gap-1"
            aria-label="Clear recently viewed"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </button>
        )}
      </div>
      <div className="space-y-3">
        {recentlyViewed.map((viewed) => {
          const article = getArticle(viewed);
          if (!article) return null;

          return (
            <Link
              key={viewed.articleId}
              href={`/support/article/${viewed.articleSlug}`}
              className="group block rounded-xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] p-4 transition-all hover:border-indigo-400/50 hover:bg-gradient-to-br hover:from-indigo-500/10 hover:to-indigo-500/5 hover:shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-0.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-500/20 px-2 py-0.5 text-[10px] font-bold text-indigo-100 ring-1 ring-indigo-400/40 uppercase tracking-wider">
                      {article.category.replace('-', ' ')}
                    </span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatTimeAgo(viewed.viewedAt)}
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-white mb-1 group-hover:text-indigo-200 transition-colors overflow-hidden text-ellipsis" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {article.title}
                  </h4>
                  <p className="text-xs text-slate-400 overflow-hidden text-ellipsis whitespace-nowrap">{article.description}</p>
                </div>
                <BookOpenCheck className="h-4 w-4 text-slate-600 group-hover:text-indigo-400 transition-colors flex-shrink-0 mt-1" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

