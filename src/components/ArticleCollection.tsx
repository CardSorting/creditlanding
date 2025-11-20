import { Link } from 'react-router-dom';
import { BookOpen, ArrowRight, CheckCircle2 } from 'lucide-react';
import { KnowledgeBaseArticle } from '../services/knowledgeBase';

interface ArticleCollection {
  id: string;
  title: string;
  description: string;
  articles: KnowledgeBaseArticle[];
  icon?: string;
}

interface ArticleCollectionProps {
  collection: ArticleCollection;
  className?: string;
}

export function ArticleCollection({ collection, className = '' }: ArticleCollectionProps) {
  return (
    <div className={`rounded-2xl border-2 border-indigo-400/30 bg-gradient-to-br from-indigo-500/10 via-slate-900/60 to-slate-900/40 p-6 ring-1 ring-indigo-400/40 backdrop-blur ${className}`}>
      <div className="flex items-start gap-4 mb-6">
        <div className="rounded-xl bg-indigo-500/20 p-3 ring-1 ring-indigo-400/30">
          <BookOpen className="h-6 w-6 text-indigo-300" />
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-bold text-white mb-2">{collection.title}</h3>
          <p className="text-sm text-slate-300 leading-relaxed">{collection.description}</p>
        </div>
      </div>
      
      <div className="space-y-3">
        {collection.articles.map((article, index) => (
          <Link
            key={article.id}
            to={`/support/article/${article.slug}`}
            className="group flex items-start gap-3 rounded-xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] p-4 transition-all hover:border-indigo-400/50 hover:bg-gradient-to-br hover:from-indigo-500/10 hover:to-indigo-500/5 hover:shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-0.5"
          >
            <div className="flex-shrink-0 mt-1">
              <div className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-xs font-bold text-indigo-200">
                {index + 1}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-white mb-1 group-hover:text-indigo-200 transition-colors overflow-hidden text-ellipsis" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                {article.title}
              </h4>
              <p className="text-xs text-slate-400 overflow-hidden text-ellipsis whitespace-nowrap">{article.description}</p>
            </div>
            <CheckCircle2 className="h-4 w-4 text-slate-600 group-hover:text-indigo-400 transition-colors flex-shrink-0 mt-1 opacity-0 group-hover:opacity-100" />
          </Link>
        ))}
      </div>
      
      <div className="mt-6 pt-6 border-t border-white/10">
        <Link
          to={`/support?collection=${collection.id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-300 hover:text-indigo-200 transition-colors"
        >
          View all {collection.articles.length} articles
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

