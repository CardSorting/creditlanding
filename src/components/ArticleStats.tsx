'use client';

import { Eye, ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react';
import { getFeedback, getArticleFeedback } from '../utils/knowledgeBase';
import { KnowledgeBaseArticle } from '../services/knowledgeBase';

interface ArticleStatsProps {
  article: KnowledgeBaseArticle;
  className?: string;
}

export function ArticleStats({ article, className = '' }: ArticleStatsProps) {
  const feedback = getArticleFeedback(article.id);
  const allFeedback = getFeedback();
  const helpfulCount = allFeedback.filter(f => f.helpful === true).length;
  const notHelpfulCount = allFeedback.filter(f => f.helpful === false).length;

  return (
    <div className={`flex items-center gap-4 flex-wrap ${className}`}>
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
        <Eye className="h-3.5 w-3.5 text-indigo-300" />
        <span className="text-xs font-medium text-slate-300">
          {article.viewCount.toLocaleString()} views
        </span>
      </div>
      
      {feedback && (
        <>
          {feedback.helpful ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/30">
              <ThumbsUp className="h-3.5 w-3.5 text-emerald-300" />
              <span className="text-xs font-medium text-emerald-200">
                {helpfulCount > 0 ? `${helpfulCount} helpful` : 'Helpful'}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-500/20 border border-red-400/30">
              <ThumbsDown className="h-3.5 w-3.5 text-red-300" />
              <span className="text-xs font-medium text-red-200">
                Needs improvement
              </span>
            </div>
          )}
        </>
      )}
      
      {helpfulCount > 0 && (
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <MessageSquare className="h-3.5 w-3.5" />
          <span>{helpfulCount + notHelpfulCount} feedback</span>
        </div>
      )}
    </div>
  );
}

