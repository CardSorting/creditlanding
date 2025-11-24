'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Clock, Eye, Tag, User, BookOpenCheck, Share2, Copy, Check, Printer } from 'lucide-react';
import { getArticle, getRelatedArticles, KnowledgeBaseArticle } from '../services/knowledgeBase';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { TableOfContents } from '../components/TableOfContents';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { ReadingProgress } from '../components/ReadingProgress';
import { ArticleFeedbackComponent } from '../components/ArticleFeedback';
import { BookmarkButton } from '../components/BookmarkButton';
import { ArticleStats } from '../components/ArticleStats';
import { addRecentlyViewed } from '../utils/knowledgeBase';

interface ArticleDetailProps {
  id?: string;
}

export default function ArticleDetail({ id: idProp }: ArticleDetailProps = {}) {
  // Support both Next.js props and React Router params
  const id = idProp || (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('id') : null) || '';
  const [article, setArticle] = useState<KnowledgeBaseArticle | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<KnowledgeBaseArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;

    const loadArticle = async () => {
      setLoading(true);
      try {
        const articleData = await getArticle(id);
        if (articleData) {
          setArticle(articleData);
          const related = await getRelatedArticles(articleData.id);
          setRelatedArticles(related);
          
          // Track recently viewed
          addRecentlyViewed({
            id: articleData.id,
            title: articleData.title,
            slug: articleData.slug,
            category: articleData.category,
          });
          
          // Update document title and meta tags for SEO
          document.title = `${articleData.title} | GALX Knowledge Base`;
          updateMetaTags(articleData);
        }
      } catch (error) {
        console.error('Failed to load article:', error);
      } finally {
        setLoading(false);
      }
    };

    loadArticle();
  }, [id]);

  const updateMetaTags = (article: KnowledgeBaseArticle) => {
    // Update or create meta tags
    const setMetaTag = (name: string, content: string) => {
      let element = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement;
      if (!element) {
        element = document.createElement('meta');
        element.name = name;
        document.head.appendChild(element);
      }
      element.content = content;
    };

    const setPropertyTag = (property: string, content: string) => {
      let element = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement;
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute('property', property);
        document.head.appendChild(element);
      }
      element.content = content;
    };

    setMetaTag('description', article.description);
    setMetaTag('keywords', article.tags.join(', '));
    setPropertyTag('og:title', article.title);
    setPropertyTag('og:description', article.description);
    setPropertyTag('og:type', 'article');
    setPropertyTag('article:published_time', article.createdAt);
    setPropertyTag('article:modified_time', article.updatedAt);
    setPropertyTag('article:author', article.author);
    article.tags.forEach((tag) => {
      setPropertyTag(`article:tag`, tag);
    });
  };

  const handleShare = async () => {
    const url = window.location.href;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: article?.title || '',
          text: article?.description || '',
          url,
        });
      } catch (error) {
        // User cancelled or error occurred
        copyToClipboard(url);
      }
    } else {
      copyToClipboard(url);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white">
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-slate-950 to-slate-950" />
          <div className="relative mx-auto max-w-4xl px-6 py-16">
            <div className="animate-pulse space-y-6">
              <div className="h-10 w-48 rounded-lg bg-slate-800/60" />
              <div className="h-16 rounded-xl bg-slate-800/60" />
              <div className="h-96 rounded-2xl bg-slate-800/60" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold mb-4">Article not found</h1>
          <p className="text-slate-400 mb-6">The article you're looking for doesn't exist or has been removed.</p>
          <Link
            href="/support"
            className="inline-flex items-center gap-2 text-indigo-400 hover:text-indigo-300 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Support
          </Link>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const categoryName = article.category
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <ReadingProgress articleId={article.id} contentLength={article.content.length} />
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-slate-950 to-slate-950" />
        <div className="absolute -left-40 top-10 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute right-20 top-32 h-96 w-96 rounded-full bg-fuchsia-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 py-8 sm:py-16">
          <Breadcrumbs
            items={[
              { label: 'Support', href: '/support' },
              { label: categoryName, href: `/support?category=${article.category}` },
              { label: article.title },
            ]}
            className="mb-8"
          />

          <Link
            href="/support"
            className="inline-flex items-center gap-2 mb-8 rounded-lg bg-white/5 px-4 py-2 text-sm text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10"
            aria-label="Back to support page"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Support
          </Link>

          <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
            <article className="rounded-2xl bg-slate-900/70 p-10 ring-1 ring-white/10 backdrop-blur border border-white/5 shadow-xl">
              <header className="mb-10 pb-8 border-b border-white/10">
                <div className="flex items-center gap-3 mb-6 flex-wrap">
                  <span className="inline-flex items-center gap-2 rounded-lg bg-indigo-500/20 px-4 py-2 text-xs font-bold text-indigo-100 ring-2 ring-indigo-400/40 uppercase tracking-wider">
                    {categoryName}
                  </span>
                  {article.featured && (
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/20 px-3 py-2 text-xs font-bold text-amber-100 ring-2 ring-amber-400/40">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-300 animate-pulse"></span>
                      Featured
                    </span>
                  )}
                </div>
                <h1 className="text-5xl font-bold mb-5 leading-tight bg-gradient-to-r from-white via-indigo-100 to-fuchsia-100 bg-clip-text text-transparent">
                  {article.title}
                </h1>
                <p className="text-xl text-slate-200 mb-8 leading-relaxed font-medium">{article.description}</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10" aria-label={`Author: ${article.author}`}>
                    <div className="rounded-md bg-indigo-500/20 p-1.5">
                      <User className="h-3.5 w-3.5 text-indigo-300" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Author</div>
                      <div className="text-sm font-medium text-white">{article.author}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10" aria-label={`Reading time: ${article.readingTime || 5} minutes`}>
                    <div className="rounded-md bg-indigo-500/20 p-1.5">
                      <Clock className="h-3.5 w-3.5 text-indigo-300" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Read</div>
                      <div className="text-sm font-medium text-white">{article.readingTime || 5} min</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10" aria-label={`View count: ${article.viewCount.toLocaleString()}`}>
                    <div className="rounded-md bg-indigo-500/20 p-1.5">
                      <Eye className="h-3.5 w-3.5 text-indigo-300" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Views</div>
                      <div className="text-sm font-medium text-white">{article.viewCount.toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10">
                    <div className="rounded-md bg-indigo-500/20 p-1.5">
                      <Clock className="h-3.5 w-3.5 text-indigo-300" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Updated</div>
                      <time dateTime={article.updatedAt} className="text-sm font-medium text-white">
                        {formatDate(article.updatedAt)}
                      </time>
                    </div>
                  </div>
                </div>
                <div className="space-y-4 pt-6 border-t border-white/10">
                  <ArticleStats article={article} />
                  <div className="flex items-center gap-3 flex-wrap">
                    <BookmarkButton article={article} variant="button" />
                    <button
                      onClick={handleShare}
                      className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 px-4 py-2.5 text-sm font-semibold text-indigo-100 ring-1 ring-indigo-400/30 transition hover:from-indigo-500/30 hover:to-indigo-600/30 hover:ring-indigo-400/50"
                      aria-label="Share this article"
                    >
                      <Share2 className="h-4 w-4" />
                      Share
                    </button>
                    <button
                      onClick={() => copyToClipboard(window.location.href)}
                      className="flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10 hover:ring-white/20"
                      aria-label="Copy article URL"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-400" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy Link
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => window.print()}
                      className="flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10 hover:ring-white/20"
                      aria-label="Print article"
                    >
                      <Printer className="h-4 w-4" />
                      Print
                    </button>
                  </div>
                </div>
              </header>

              {article.tags.length > 0 && (
                <div className="mb-10 pb-8 border-b border-white/10">
                  <div className="flex items-center gap-2 mb-4">
                    <Tag className="h-4 w-4 text-slate-400" />
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tags</span>
                  </div>
                  <div className="flex flex-wrap gap-2" role="list" aria-label="Article tags">
                    {article.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-200 ring-1 ring-indigo-400/30 hover:bg-indigo-500/20 transition-colors"
                        role="listitem"
                      >
                        <Tag className="h-3 w-3" aria-hidden="true" />
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mb-8">
                <MarkdownRenderer content={article.content} />
              </div>

              <ArticleFeedbackComponent articleId={article.id} className="mt-12" />

              {relatedArticles.length > 0 && (
                <div className="mt-14 pt-10 border-t-2 border-white/10">
                  <div className="flex items-center gap-3 mb-8">
                    <div className="rounded-lg bg-indigo-500/20 p-2.5 border border-indigo-400/30">
                      <BookOpenCheck className="h-6 w-6 text-indigo-300" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white">Related Articles</h2>
                      <p className="text-xs text-slate-400 mt-1">Continue reading</p>
                    </div>
                  </div>
                  <div className="grid gap-5 md:grid-cols-2">
                    {relatedArticles.map((related) => (
                      <Link
                        key={related.id}
                        href={`/support/article/${related.slug}`}
                        className="group relative rounded-xl border-2 border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] p-6 transition-all hover:border-indigo-400/50 hover:bg-gradient-to-br hover:from-indigo-500/10 hover:to-indigo-500/5 hover:shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-indigo-400/40"
                        aria-label={`Read article: ${related.title}`}
                      >
                        <div className="flex items-center gap-2 mb-3">
                          <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-500/20 px-2.5 py-1 text-[10px] font-bold text-indigo-100 ring-1 ring-indigo-400/40 uppercase tracking-wider">
                            {related.category.replace('-', ' ')}
                          </span>
                          <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {related.readingTime || 5} min
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-white mb-2 group-hover:text-indigo-200 transition-colors pr-8">
                          {related.title}
                        </h3>
                        <p className="text-sm text-slate-300 leading-relaxed mb-4">{related.description}</p>
                        <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-300 opacity-0 group-hover:opacity-100 transition-opacity">
                          Read article
                          <span className="transition group-hover:translate-x-1" aria-hidden="true">→</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </article>

            <aside className="lg:sticky lg:top-24 h-fit space-y-4">
              <div className="rounded-2xl bg-slate-900/60 p-6 ring-1 ring-white/10 backdrop-blur">
                <TableOfContents content={article.content} />
              </div>
              {relatedArticles.length > 0 && (
                <div className="hidden lg:block rounded-2xl bg-slate-900/60 p-6 ring-1 ring-white/10 backdrop-blur">
                  <div className="flex items-center gap-2 mb-4">
                    <BookOpenCheck className="h-5 w-5 text-indigo-300" />
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Quick Links</h3>
                  </div>
                  <div className="space-y-2">
                    {relatedArticles.slice(0, 3).map((related) => (
                      <Link
                        key={related.id}
                        href={`/support/article/${related.slug}`}
                        className="block rounded-lg border border-white/10 bg-white/5 p-3 transition-all hover:border-indigo-400/50 hover:bg-indigo-500/10 group"
                      >
                        <h4 className="text-sm font-semibold text-white mb-1 group-hover:text-indigo-200 transition-colors overflow-hidden text-ellipsis" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                          {related.title}
                        </h4>
                        <p className="text-xs text-slate-400 overflow-hidden text-ellipsis whitespace-nowrap">{related.description}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
