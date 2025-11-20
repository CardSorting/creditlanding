import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Eye, Tag, User, BookOpenCheck, Share2, Copy, Check } from 'lucide-react';
import { getArticle, getRelatedArticles, KnowledgeBaseArticle } from '../services/knowledgeBase';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { TableOfContents } from '../components/TableOfContents';
import { Breadcrumbs } from '../components/Breadcrumbs';

export default function ArticleDetail() {
  const { id } = useParams<{ id: string }>();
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
          
          // Update document title and meta tags for SEO
          document.title = `${articleData.title} | GAL-X Knowledge Base`;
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
            to="/support"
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
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-slate-950 to-slate-950" />
        <div className="absolute -left-40 top-10 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute right-20 top-32 h-96 w-96 rounded-full bg-fuchsia-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-6 py-16">
          <Breadcrumbs
            items={[
              { label: 'Support', href: '/support' },
              { label: categoryName, href: `/support?category=${article.category}` },
              { label: article.title },
            ]}
            className="mb-8"
          />

          <Link
            to="/support"
            className="inline-flex items-center gap-2 mb-8 rounded-lg bg-white/5 px-4 py-2 text-sm text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10"
            aria-label="Back to support page"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Support
          </Link>

          <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
            <article className="rounded-2xl bg-slate-900/70 p-8 ring-1 ring-white/10 backdrop-blur">
              <header className="mb-8">
                <div className="flex items-center gap-3 mb-4 flex-wrap">
                  <span className="rounded-full bg-indigo-500/20 px-4 py-1 text-xs font-semibold text-indigo-100 ring-1 ring-indigo-400/30 uppercase tracking-wider">
                    {categoryName}
                  </span>
                  {article.featured && (
                    <span className="rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-100 ring-1 ring-amber-400/30">
                      Featured
                    </span>
                  )}
                </div>
                <h1 className="text-4xl font-semibold mb-4 bg-gradient-to-r from-white via-indigo-200 to-fuchsia-200 bg-clip-text text-transparent">
                  {article.title}
                </h1>
                <p className="text-xl text-slate-300 mb-6">{article.description}</p>
                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400">
                  <div className="flex items-center gap-2" aria-label={`Author: ${article.author}`}>
                    <User className="h-4 w-4" aria-hidden="true" />
                    <span>{article.author}</span>
                  </div>
                  <div className="flex items-center gap-2" aria-label={`Reading time: ${article.readingTime || 5} minutes`}>
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span>{article.readingTime || 5} min read</span>
                  </div>
                  <div className="flex items-center gap-2" aria-label={`View count: ${article.viewCount.toLocaleString()}`}>
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    <span>{article.viewCount.toLocaleString()} views</span>
                  </div>
                  <time dateTime={article.updatedAt} className="text-slate-500">
                    Updated {formatDate(article.updatedAt)}
                  </time>
                </div>
                <div className="flex items-center gap-3 mt-6 pt-6 border-t border-white/10">
                  <button
                    onClick={handleShare}
                    className="flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10"
                    aria-label="Share this article"
                  >
                    <Share2 className="h-4 w-4" />
                    Share
                  </button>
                  <button
                    onClick={() => copyToClipboard(window.location.href)}
                    className="flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10"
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
                </div>
              </header>

              {article.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-8 pb-8 border-b border-white/10" role="list" aria-label="Article tags">
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300 ring-1 ring-white/10"
                      role="listitem"
                    >
                      <Tag className="h-3 w-3" aria-hidden="true" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="prose prose-invert prose-lg max-w-none mb-8">
                <MarkdownRenderer content={article.content} />
              </div>

              {relatedArticles.length > 0 && (
                <div className="mt-12 pt-8 border-t border-white/10">
                  <div className="flex items-center gap-2 mb-6">
                    <BookOpenCheck className="h-5 w-5 text-indigo-300" aria-hidden="true" />
                    <h2 className="text-2xl font-semibold text-white">Related Articles</h2>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {relatedArticles.map((related) => (
                      <Link
                        key={related.id}
                        to={`/support/article/${related.slug}`}
                        className="group rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-indigo-400/40 hover:bg-slate-900/80 focus:outline-none focus:ring-2 focus:ring-indigo-400/40"
                        aria-label={`Read article: ${related.title}`}
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-[11px] font-semibold text-indigo-100 ring-1 ring-indigo-400/30 uppercase">
                            {related.category.replace('-', ' ')}
                          </span>
                          <span className="text-xs text-slate-400">
                            {related.readingTime || 5} min read
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-indigo-300 transition">
                          {related.title}
                        </h3>
                        <p className="text-sm text-slate-300 leading-relaxed">{related.description}</p>
                        <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-indigo-200">
                          Read article
                          <span className="text-indigo-200 transition group-hover:translate-x-1" aria-hidden="true">→</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </article>

            <aside className="lg:sticky lg:top-24 h-fit">
              <div className="rounded-2xl bg-slate-900/60 p-6 ring-1 ring-white/10 backdrop-blur">
                <TableOfContents content={article.content} />
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
