import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Eye, Tag, ArrowRight } from 'lucide-react';
import { KnowledgeBaseArticle } from '../services/knowledgeBase';

interface ArticlePreviewCardProps {
  article: KnowledgeBaseArticle;
  delay?: number;
}

export function ArticlePreviewCard({ article, delay = 300 }: ArticlePreviewCardProps) {
  const [showPreview, setShowPreview] = useState(false);
  const [timeoutId, setTimeoutId] = useState<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    const id = setTimeout(() => {
      setShowPreview(true);
    }, delay);
    setTimeoutId(id);
  };

  const handleMouseLeave = () => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      setTimeoutId(null);
    }
    setShowPreview(false);
  };

  const formatReadingTime = (article: KnowledgeBaseArticle) => {
    return `${article.readingTime || 5} min read`;
  };

  return (
    <div
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {showPreview && (
        <div className="absolute left-full top-0 ml-4 w-80 z-50 pointer-events-none animate-fadeIn">
          <div className="rounded-xl border-2 border-indigo-400/50 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-5 shadow-2xl backdrop-blur ring-1 ring-indigo-400/50">
            <div className="flex items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-500/20 px-2.5 py-1 text-[10px] font-bold text-indigo-100 ring-1 ring-indigo-400/40 uppercase tracking-wider">
                {article.category.replace('-', ' ')}
              </span>
              <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatReadingTime(article)}
              </span>
            </div>
            <h4 className="text-base font-bold text-white mb-2 overflow-hidden text-ellipsis" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
              {article.title}
            </h4>
            <p className="text-sm text-slate-300 leading-relaxed mb-3 overflow-hidden text-ellipsis" style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' }}>
              {article.description}
            </p>
            {article.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {article.tags.slice(0, 3).map(tag => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-md bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-400 ring-1 ring-white/10"
                  >
                    <Tag className="h-2.5 w-2.5" />
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <div className="flex items-center justify-between pt-3 border-t border-white/10">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Eye className="h-3.5 w-3.5" />
                <span>{article.viewCount.toLocaleString()} views</span>
              </div>
              <Link
                to={`/support/article/${article.slug}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 hover:text-indigo-200 transition-colors pointer-events-auto"
                onClick={(e) => e.stopPropagation()}
              >
                Read article
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

