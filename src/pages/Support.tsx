'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft,
  Search,
  MessageCircle,
  Mail,
  ShieldCheck,
  Clock3,
  Rocket,
  Sparkles,
  Coins,
  Truck,
  LifeBuoy,
  Bug,
  RefreshCw,
  CreditCard,
  BookOpenCheck,
  Bell,
  X,
  Loader2
} from 'lucide-react';
import { 
  getCategories, 
  getPopularArticles, 
  searchArticles,
  getArticles,
  KnowledgeBaseArticle,
  KnowledgeBaseCategory,
  ArticleSearchResult
} from '../services/knowledgeBase';
import { SearchHighlight } from '../components/SearchHighlight';
import { ApiStatusBanner } from '../components/ApiStatusBanner';
import { SearchSuggestions } from '../components/SearchSuggestions';
import { BookmarkButton } from '../components/BookmarkButton';
import { RecentlyViewedArticles } from '../components/RecentlyViewedArticles';
import { addRecentSearch, clearRecentSearches, getBookmarks } from '../utils/knowledgeBase';
import { Filter, Bookmark as BookmarkIcon } from 'lucide-react';
import { PageLayout } from '../components/PageLayout';

type ElementType = React.ElementType;

function InfoTile({ icon, title, description, pill }: { icon: React.ReactNode; title: string; description: string; pill: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4 ring-1 ring-white/10 backdrop-blur">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          {icon}
          <span>{title}</span>
        </div>
        <span className="rounded-full bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-indigo-100 ring-1 ring-white/10">
          {pill}
        </span>
      </div>
      <p className="mt-2 text-sm text-slate-300 leading-relaxed">
        {description}
      </p>
    </div>
  );
}

const iconMap: Record<string, ElementType> = {
  rocket: Rocket,
  sparkles: Sparkles,
  coins: Coins,
  truck: Truck,
  bug: Bug,
  'credit-card': CreditCard,
};

export default function Support() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [popularArticles, setPopularArticles] = useState<KnowledgeBaseArticle[]>([]);
  const [allArticles, setAllArticles] = useState<KnowledgeBaseArticle[]>([]);
  const [categories, setCategories] = useState<KnowledgeBaseCategory[]>([]);
  const [searchResults, setSearchResults] = useState<ArticleSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [showBookmarks, setShowBookmarks] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [popular, cats, all] = await Promise.all([
          getPopularArticles(4),
          getCategories(),
          getArticles(),
        ]);
        setPopularArticles(popular);
        setCategories(cats);
        setAllArticles(all);
      } catch (error) {
        // Error handling is done in the service layer with fallback data
        // Still set loading to false so UI can render
        console.warn('Support data loading completed with fallback:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setIsSearching(false);
      setShowSuggestions(true);
      return;
    }

    const performSearch = async () => {
      setIsSearching(true);
      setShowSuggestions(false);
      try {
        const results = await searchArticles(searchQuery, 10);
        setSearchResults(results);
        addRecentSearch(searchQuery);
      } catch (error) {
        console.error('Search failed:', error);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    };

    const debounceTimer = setTimeout(performSearch, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  // Enhanced keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K to focus search
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="search"]') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
          searchInput.select();
        }
      }
      // Escape to clear search
      if (e.key === 'Escape' && searchQuery) {
        setSearchQuery('');
        const searchInput = document.querySelector('input[type="search"]') as HTMLInputElement;
        if (searchInput) {
          searchInput.blur();
        }
      }
      // Arrow down to navigate search results
      if (e.key === 'ArrowDown' && searchResults.length > 0 && document.activeElement?.tagName === 'INPUT') {
        e.preventDefault();
        const firstResult = document.querySelector('[data-search-result]') as HTMLElement;
        if (firstResult) {
          firstResult.focus();
        }
      }
      // '/' to focus search (when not typing in input)
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="search"]') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchQuery, searchResults]);


  const handleArticleClick = (article: KnowledgeBaseArticle) => {
    router.push(`/support/article/${article.slug}`);
  };

  const handleSearchSelect = (query: string) => {
    setSearchQuery(query);
    setShowSuggestions(false);
  };

  const formatReadingTime = (article: KnowledgeBaseArticle) => {
    return `${article.readingTime || 5} min read`;
  };

  const getAllTags = () => {
    const tagSet = new Set<string>();
    allArticles.forEach(article => {
      article.tags.forEach(tag => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  };

  const filteredArticles = showBookmarks 
    ? getBookmarks().map(bookmark => 
        allArticles.find(a => a.id === bookmark.articleId)
      ).filter((a): a is KnowledgeBaseArticle => a !== undefined)
    : selectedCategory 
      ? allArticles.filter(a => a.category === selectedCategory)
      : popularArticles;

  const displayArticles = selectedTag
    ? filteredArticles.filter(a => a.tags.includes(selectedTag))
    : filteredArticles;


  return (
    <PageLayout>
      <div className="bg-slate-950 text-white w-full">
      <ApiStatusBanner />
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-slate-950 to-slate-950" />
        <div className="absolute -left-40 top-10 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute right-20 top-32 h-96 w-96 rounded-full bg-fuchsia-500/10 blur-3xl" />

          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-16 space-y-8 sm:space-y-10">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg bg-white/5 px-4 py-2 text-sm text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
            <div className="hidden sm:flex items-center gap-3 text-sm text-slate-300">
              <ShieldCheck className="h-4 w-4 text-emerald-300" />
              <span>All systems operational</span>
              <span className="text-slate-500">•</span>
              <Clock3 className="h-4 w-4 text-indigo-300" />
              <span>Avg. first reply: under 2 hours</span>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900/70 px-8 py-12 ring-1 ring-white/10 backdrop-blur space-y-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-400/20">
                  <BookOpenCheck className="h-3.5 w-3.5 text-indigo-300" />
                  <p className="text-xs font-semibold uppercase tracking-[0.15em] text-indigo-200/90">Support & Knowledge Base</p>
                </div>
                <h1 className="text-5xl font-bold leading-[1.1] sm:text-6xl bg-gradient-to-r from-white via-indigo-100 to-fuchsia-100 bg-clip-text text-transparent">
                  How can we help?
                </h1>
                <p className="text-xl text-slate-200 max-w-3xl leading-relaxed">
                  Clear answers for designing, shipping, royalties, and account security—plus real humans when you need them.
                </p>
              </div>
              <div className="flex h-full items-start gap-3 rounded-xl bg-gradient-to-br from-amber-500/10 to-amber-600/5 px-5 py-4 ring-1 ring-amber-400/20 border border-amber-400/10">
                <div className="rounded-lg bg-amber-500/20 p-2">
                  <Bell className="h-5 w-5 text-amber-300" />
                </div>
                <div className="text-sm space-y-1">
                  <div className="font-semibold text-white">Priority creators</div>
                  <div className="text-slate-300 leading-relaxed">Pro/Studio tickets are fast-tracked with live triage.</div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <label className="relative flex-1" htmlFor="kb-search">
                  <Search className={`absolute left-3 top-3.5 h-5 w-5 ${isSearching ? 'text-indigo-400 animate-pulse' : 'text-slate-400'}`} aria-hidden="true" />
                  <input
                    id="kb-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                    placeholder="Search articles, policies, or troubleshooting... (⌘K or /)"
                    aria-label="Search knowledge base articles"
                    aria-describedby="search-hint"
                    className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-base text-white placeholder:text-slate-400 focus:border-indigo-400 focus:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-indigo-400/40 transition"
                  />
                  <span id="search-hint" className="sr-only">Press Cmd+K or Ctrl+K to focus search</span>
                  {searchQuery && (
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setShowSuggestions(true);
                      }}
                      className="absolute right-3 top-3.5 text-slate-400 hover:text-white transition"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  )}
                  {showSuggestions && (
                    <SearchSuggestions
                      query={searchQuery}
                      articles={allArticles}
                      onSelect={handleSearchSelect}
                      onClear={() => {
                        clearRecentSearches();
                        setShowSuggestions(false);
                      }}
                    />
                  )}
                </label>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition ${
                      showFilters || selectedTag || selectedCategory
                        ? 'bg-indigo-500/30 text-white ring-2 ring-indigo-400/50'
                        : 'bg-white/5 text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
                    }`}
                  >
                    <Filter className="h-4 w-4" />
                    Filters
                  </button>
                  <button
                    onClick={() => setShowBookmarks(!showBookmarks)}
                    className={`relative flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition ${
                      showBookmarks
                        ? 'bg-amber-500/30 text-amber-200 ring-2 ring-amber-400/50'
                        : 'bg-white/5 text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
                    }`}
                  >
                    <BookmarkIcon className="h-4 w-4" />
                    Saved
                    {getBookmarks().length > 0 && (
                      <span className="ml-1 rounded-full bg-indigo-500/30 px-2 py-0.5 text-[10px] font-bold text-indigo-200 ring-1 ring-indigo-400/40">
                        {getBookmarks().length}
                      </span>
                    )}
                  </button>
                </div>
              </div>
              
              {(showFilters || selectedTag || selectedCategory) && (
                <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl border border-white/10 bg-white/5">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Filters:</span>
                  {selectedCategory && (
                    <button
                      onClick={() => setSelectedCategory(null)}
                      className="inline-flex items-center gap-2 rounded-lg bg-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-200 ring-1 ring-indigo-400/40"
                    >
                      {categories.find(c => c.id === selectedCategory)?.name || selectedCategory}
                      <X className="h-3 w-3" />
                    </button>
                  )}
                  {selectedTag && (
                    <button
                      onClick={() => setSelectedTag(null)}
                      className="inline-flex items-center gap-2 rounded-lg bg-fuchsia-500/20 px-3 py-1.5 text-xs font-semibold text-fuchsia-200 ring-1 ring-fuchsia-400/40"
                    >
                      {selectedTag}
                      <X className="h-3 w-3" />
                    </button>
                  )}
                  {(selectedCategory || selectedTag) && (
                    <button
                      onClick={() => {
                        setSelectedCategory(null);
                        setSelectedTag(null);
                      }}
                      className="text-xs text-slate-400 hover:text-white transition"
                    >
                      Clear all
                    </button>
                  )}
                  {showFilters && !selectedTag && (
                    <div className="flex flex-wrap gap-2">
                      {getAllTags().slice(0, 8).map(tag => (
                        <button
                          key={tag}
                          onClick={() => setSelectedTag(tag)}
                          className="rounded-lg bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 ring-1 ring-white/10 hover:bg-fuchsia-500/20 hover:text-fuchsia-200 hover:ring-fuchsia-400/40 transition"
                        >
                          {tag}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="grid w-full gap-3 sm:grid-cols-2">
                <button className="flex items-center justify-center gap-2 rounded-xl bg-indigo-500/20 px-4 py-3 text-sm font-medium text-white ring-1 ring-indigo-300/40 transition hover:bg-indigo-500/30 active:scale-95">
                  <MessageCircle className="h-4 w-4" />
                  <span className="hidden sm:inline">Live chat (9am–9pm PT)</span>
                  <span className="sm:hidden">Live chat</span>
                </button>
                <button className="flex items-center justify-center gap-2 rounded-xl bg-white/5 px-4 py-3 text-sm font-medium text-white ring-1 ring-white/10 transition hover:bg-white/10 active:scale-95">
                  <Mail className="h-4 w-4" />
                  <span className="hidden sm:inline">Email support@galx.ai</span>
                  <span className="sm:hidden">Email</span>
                </button>
              </div>
            </div>

            {/* Search Results */}
            {searchQuery && (
              <div className="rounded-xl border-2 border-indigo-400/40 bg-gradient-to-br from-indigo-500/15 via-indigo-500/10 to-transparent p-6 ring-1 ring-indigo-400/50 backdrop-blur shadow-lg shadow-indigo-500/10">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-indigo-400/20">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-indigo-500/20 p-2 border border-indigo-400/30">
                      <Search className="h-5 w-5 text-indigo-300" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        Search Results
                        {isSearching && <Loader2 className="h-4 w-4 animate-spin text-indigo-300" />}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">Found matching articles</p>
                    </div>
                  </div>
                  <div className="px-4 py-2 rounded-lg bg-indigo-500/20 border border-indigo-400/30">
                    <span className="text-sm font-semibold text-indigo-100">
                      {searchResults.length} {searchResults.length === 1 ? 'result' : 'results'}
                    </span>
                  </div>
                </div>
                {searchResults.length > 0 ? (
                  <div className="space-y-3">
                    {searchResults.map((result) => (
                      <div
                        key={result.article.id}
                        data-search-result
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            handleArticleClick(result.article);
                          }
                        }}
                        className="group relative rounded-xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] p-5 transition-all hover:border-indigo-400/50 hover:bg-gradient-to-br hover:from-indigo-500/10 hover:to-indigo-500/5 hover:shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-indigo-400/50 cursor-pointer"
                      >
                        <div className="absolute top-4 right-4">
                          <BookmarkButton article={result.article} />
                        </div>
                        <div
                          onClick={() => handleArticleClick(result.article)}
                          className="w-full"
                        >
                          <div className="flex items-start justify-between gap-4 mb-3 pr-10">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-500/20 px-2.5 py-1 text-[10px] font-bold text-indigo-100 ring-1 ring-indigo-400/40 uppercase tracking-wider">
                                {result.article.category.replace('-', ' ')}
                              </span>
                              <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                                <Clock3 className="h-3 w-3" />
                                {formatReadingTime(result.article)}
                              </span>
                            </div>
                            {result.article.featured && (
                              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-100 ring-1 ring-amber-400/30">
                                Featured
                              </span>
                            )}
                          </div>
                          <h4 className="text-lg font-bold text-white mb-2 group-hover:text-indigo-200 transition-colors">
                            <SearchHighlight text={result.article.title} query={searchQuery} />
                          </h4>
                          <p className="text-sm text-slate-300 leading-relaxed mb-3">
                            <SearchHighlight text={result.article.description} query={searchQuery} />
                          </p>
                          {result.highlights.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-white/5 rounded-lg bg-indigo-500/5 p-3">
                              <div className="flex items-start gap-2 mb-1">
                                <span className="text-[10px] font-semibold text-indigo-300 uppercase tracking-wider">Quick Answer</span>
                              </div>
                              <p className="text-xs text-slate-300 leading-relaxed">
                                "<SearchHighlight text={result.highlights[0].substring(0, 150) + (result.highlights[0].length > 150 ? '...' : '')} query={searchQuery} />"
                              </p>
                            </div>
                          )}
                          <div className="mt-4 flex items-center justify-between">
                            <div className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-300 opacity-0 group-hover:opacity-100 transition-opacity">
                              Read article
                              <span className="transition group-hover:translate-x-1">→</span>
                            </div>
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <span className="text-xs text-slate-500">
                                {result.article.viewCount.toLocaleString()} views
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : !isSearching && (
                  <div className="text-center py-12">
                    <Search className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                    <p className="text-slate-300 font-medium">No articles found</p>
                    <p className="text-sm text-slate-500 mt-1">Try different keywords or browse categories below</p>
                  </div>
                )}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <InfoTile
                icon={<ShieldCheck className="h-5 w-5 text-emerald-300" />}
                title="Platform status"
                description="Print, designer, and marketplace are healthy. Incident response on-call 24/7."
                pill="All green"
              />
              <InfoTile
                icon={<Clock3 className="h-5 w-5 text-indigo-300" />}
                title="Help by role"
                description="Creators: design and royalties. Buyers: shipping and returns. Admins: compliance & billing."
                pill="Role-aware"
              />
              <InfoTile
                icon={<RefreshCw className="h-5 w-5 text-fuchsia-300" />}
                title="Resolution guarantee"
                description="We escalate stuck tickets after 48 hours and comp credits for any failed SLAs."
                pill="SLA-backed"
              />
            </div>
          </div>

          {!searchQuery ? (
            <>
              <section className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
                <div className="rounded-2xl bg-slate-900/60 p-8 ring-1 ring-white/10 backdrop-blur border border-white/5">
                  <div className="flex items-start justify-between gap-4 mb-8 pb-6 border-b border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-indigo-500/20 p-2.5 border border-indigo-400/30">
                        <BookOpenCheck className="h-6 w-6 text-indigo-300" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-white">Popular answers</h2>
                        <p className="text-xs text-slate-400 mt-1">Most helpful articles this week</p>
                      </div>
                    </div>
                    <span className="rounded-full bg-indigo-500/15 px-3 py-1.5 text-[10px] font-bold text-indigo-200 ring-1 ring-indigo-400/30 uppercase tracking-wider">
                      Curated
                    </span>
                  </div>
                  {loading ? (
                    <div className="mt-6 flex items-center justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
                    </div>
                  ) : displayArticles.length === 0 && showBookmarks ? (
                    <div className="text-center py-12">
                      <BookmarkIcon className="h-16 w-16 text-slate-600 mx-auto mb-4" />
                      <p className="text-slate-300 font-medium text-lg mb-2">No saved articles yet</p>
                      <p className="text-sm text-slate-500">Bookmark articles to save them for later</p>
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                      {displayArticles.map((article, index) => (
                        <div
                          key={article.id}
                          className="group relative rounded-xl border border-white/10 bg-gradient-to-br from-white/5 to-white/[0.02] p-6 transition-all hover:border-indigo-400/50 hover:bg-gradient-to-br hover:from-indigo-500/10 hover:to-indigo-500/5 hover:shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-1"
                        >
                          <div className="absolute top-4 right-4 flex items-center gap-2">
                            <BookmarkButton article={article} />
                            {!showBookmarks && (
                              <div className="text-4xl font-black text-slate-800/20 group-hover:text-indigo-500/20 transition-colors">
                                {String(index + 1).padStart(2, '0')}
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => handleArticleClick(article)}
                            className="w-full text-left"
                          >
                            <div className="flex items-center gap-2 mb-4 flex-wrap">
                              <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-500/20 px-2.5 py-1 text-[10px] font-bold text-indigo-100 ring-1 ring-indigo-400/40 uppercase tracking-wider">
                                {article.category.replace('-', ' ')}
                              </span>
                              <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                                <Clock3 className="h-3 w-3" />
                                {formatReadingTime(article)}
                              </span>
                              {article.featured && (
                                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold text-amber-100 ring-1 ring-amber-400/30">
                                  Featured
                                </span>
                              )}
                            </div>
                            <h3 className="text-lg font-bold text-white mb-2 group-hover:text-indigo-200 transition-colors pr-16">{article.title}</h3>
                            <p className="text-sm text-slate-300 leading-relaxed mb-4">{article.description}</p>
                            {article.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mb-4">
                                {article.tags.slice(0, 3).map(tag => (
                                  <span
                                    key={tag}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedTag(tag);
                                      setShowFilters(true);
                                    }}
                                    className="inline-flex items-center rounded-md bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-400 ring-1 ring-white/10 hover:bg-fuchsia-500/20 hover:text-fuchsia-200 hover:ring-fuchsia-400/40 transition cursor-pointer"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-300 opacity-0 group-hover:opacity-100 transition-opacity">
                              Read article
                              <span className="transition group-hover:translate-x-1">→</span>
                            </div>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <RecentlyViewedArticles articles={allArticles} />
                  
                  <div className="rounded-2xl bg-gradient-to-br from-indigo-500/20 via-slate-900 to-slate-950 p-6 ring-1 ring-indigo-400/40 backdrop-blur">
                    <div className="mb-3 flex items-center gap-2">
                      <LifeBuoy className="h-6 w-6 text-indigo-200" />
                      <h3 className="text-xl font-semibold text-white">Get human help fast</h3>
                    </div>
                    <ul className="space-y-3 text-sm text-slate-200">
                      <li className="flex items-start gap-2">
                        <span className="mt-1 h-2 w-2 rounded-full bg-emerald-300" />
                        Live triage for design blockers or urgent launches.
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="mt-1 h-2 w-2 rounded-full bg-indigo-300" />
                        White-glove setup for new teams and enterprise rollouts.
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="mt-1 h-2 w-2 rounded-full bg-fuchsia-300" />
                        Billing, refunds, and shipping escalations handled within 1 business day.
                      </li>
                    </ul>
                    <div className="mt-5 grid gap-3">
                      <button className="rounded-xl bg-white text-slate-900 px-4 py-3 text-sm font-semibold transition hover:bg-slate-100">
                        Open a priority ticket
                      </button>
                      <button className="rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:border-indigo-300/60 hover:bg-indigo-500/10">
                        Book onboarding session
                      </button>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-slate-900/70 p-6 ring-1 ring-white/10 backdrop-blur">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white">
                      <ShieldCheck className="h-5 w-5 text-emerald-300" />
                      Status snapshot
                    </div>
                    <div className="mt-3 space-y-2 text-sm text-slate-200">
                      <div className="flex items-center justify-between">
                        <span>Designer & uploads</span>
                        <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-100">Operational</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Print & fulfillment</span>
                        <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-100">On schedule</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Payments & wallet</span>
                        <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-100">Healthy</span>
                      </div>
                      <div className="rounded-lg bg-white/5 px-3 py-2 text-xs text-slate-300 ring-1 ring-white/10">
                        If anything degrades, we'll post updates here and credit impacted orders automatically.
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Categories */}
              <section className="space-y-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                  <h2 className="text-2xl font-bold text-white px-4">Browse by Category</h2>
                  <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                </div>
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
                  </div>
                ) : (
                  <div className="grid gap-4 lg:grid-cols-2">
                    {categories.map((category) => {
                      const IconComponent = iconMap[category.icon] || BookOpenCheck;
                      return (
                        <button
                          key={category.id}
                          onClick={() => {
                            setSelectedCategory(selectedCategory === category.id ? null : category.id);
                            router.push(`/support?category=${category.id}`);
                          }}
                          className={`group text-left rounded-2xl border-2 p-6 ring-1 backdrop-blur transition-all ${
                            selectedCategory === category.id
                              ? 'border-indigo-400/60 bg-gradient-to-br from-indigo-500/20 to-indigo-500/10 ring-indigo-400/40 shadow-lg shadow-indigo-500/20'
                              : 'border-white/10 bg-gradient-to-br from-slate-900/60 to-slate-900/40 hover:border-indigo-400/40 hover:bg-gradient-to-br hover:from-indigo-500/10 hover:to-indigo-500/5 hover:shadow-lg hover:shadow-indigo-500/10 hover:-translate-y-0.5'
                          }`}
                        >
                          <div className="flex items-start gap-4">
                            <div className={`rounded-xl p-4 ring-1 transition-all ${
                              selectedCategory === category.id
                                ? 'bg-indigo-500/30 ring-indigo-400/50 shadow-lg shadow-indigo-500/20'
                                : 'bg-white/5 ring-white/10 group-hover:bg-indigo-500/20 group-hover:ring-indigo-400/30'
                            }`}>
                              <IconComponent className={`h-7 w-7 transition-colors ${
                                selectedCategory === category.id ? 'text-indigo-200' : 'text-indigo-300 group-hover:text-indigo-200'
                              }`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2 mb-2">
                                <h3 className="text-xl font-bold text-white group-hover:text-indigo-200 transition-colors">{category.name}</h3>
                                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                                  selectedCategory === category.id
                                    ? 'bg-indigo-500/30 text-indigo-100'
                                    : 'bg-white/5 text-slate-400 group-hover:bg-indigo-500/20 group-hover:text-indigo-200'
                                } transition-colors`}>
                                  {category.articleCount}
                                </span>
                              </div>
                              <p className="text-sm text-slate-300 leading-relaxed mb-3">{category.description}</p>
                              <div className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-300 opacity-0 group-hover:opacity-100 transition-opacity">
                                View guides
                                <span className="transition group-hover:translate-x-1">→</span>
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="rounded-2xl bg-gradient-to-br from-indigo-500/10 via-slate-900 to-slate-950 p-8 ring-1 ring-indigo-400/40 backdrop-blur">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-white flex items-center gap-2">
                    <Sparkles className="h-6 w-6 text-indigo-200" />
                    Still need help?
                  </h2>
                  <p className="mt-2 text-slate-300 max-w-3xl">
                    Tell us what you are trying to do—launch a drop, resolve a print issue, or prep enterprise onboarding.
                    We'll route your request to the right specialist and follow with a written summary.
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:w-[420px]">
                  <button className="flex items-center justify-center gap-2 rounded-xl bg-white text-slate-900 px-4 py-3 text-sm font-semibold transition hover:bg-slate-100">
                    Start a chat
                  </button>
                  <button className="flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:border-indigo-300/60 hover:bg-indigo-500/10">
                    Schedule a call
                  </button>
                </div>
              </div>
            </section>
            </>
          ) : null}
        </div>
      </div>
      </div>
    </PageLayout>
  );
}
