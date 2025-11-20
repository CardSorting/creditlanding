import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
  KnowledgeBaseArticle,
  KnowledgeBaseCategory,
  ArticleSearchResult
} from '../services/knowledgeBase';
import { SearchHighlight } from '../components/SearchHighlight';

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
  const [categories, setCategories] = useState<KnowledgeBaseCategory[]>([]);
  const [searchResults, setSearchResults] = useState<ArticleSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [popular, cats] = await Promise.all([
          getPopularArticles(4),
          getCategories(),
        ]);
        setPopularArticles(popular);
        setCategories(cats);
      } catch (error) {
        console.error('Failed to load support data:', error);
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
      return;
    }

    const performSearch = async () => {
      setIsSearching(true);
      try {
        const results = await searchArticles(searchQuery, 10);
        setSearchResults(results);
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

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K to focus search
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="search"]') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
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
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchQuery]);


  const handleArticleClick = (article: KnowledgeBaseArticle) => {
    navigate(`/support/article/${article.slug}`);
  };

  const formatReadingTime = (article: KnowledgeBaseArticle) => {
    return `${article.readingTime || 5} min read`;
  };


  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-slate-950 to-slate-950" />
        <div className="absolute -left-40 top-10 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />
        <div className="absolute right-20 top-32 h-96 w-96 rounded-full bg-fuchsia-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-6 py-16 space-y-10">
          <div className="flex items-center justify-between gap-4">
            <Link
              to="/"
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

          <div className="rounded-2xl bg-slate-900/70 px-6 py-10 ring-1 ring-white/10 backdrop-blur space-y-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-indigo-200/80">Support & Knowledge Base</p>
                <h1 className="mt-2 text-4xl font-semibold leading-tight sm:text-5xl bg-gradient-to-r from-white via-indigo-200 to-fuchsia-200 bg-clip-text text-transparent">
                  How can we help?
                </h1>
                <p className="mt-3 text-lg text-slate-300 max-w-3xl">
                  Clear answers for designing, shipping, royalties, and account security—plus real humans when you need them.
                </p>
              </div>
              <div className="flex h-full items-start gap-3 rounded-xl bg-white/5 px-4 py-3 ring-1 ring-white/10">
                <Bell className="h-5 w-5 text-amber-300" />
                <div className="text-sm text-slate-200">
                  <div className="font-medium text-white">Priority creators</div>
                  <div className="text-slate-300">Pro/Studio tickets are fast-tracked with live triage.</div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4 md:flex-row md:items-center">
              <label className="relative flex-1" htmlFor="kb-search">
                <Search className={`absolute left-3 top-3.5 h-5 w-5 ${isSearching ? 'text-indigo-400 animate-pulse' : 'text-slate-400'}`} aria-hidden="true" />
                <input
                  id="kb-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles, policies, or troubleshooting... (⌘K)"
                  aria-label="Search knowledge base articles"
                  aria-describedby="search-hint"
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-base text-white placeholder:text-slate-400 focus:border-indigo-400 focus:bg-slate-900/60 focus:outline-none focus:ring-2 focus:ring-indigo-400/40 transition"
                />
                <span id="search-hint" className="sr-only">Press Cmd+K or Ctrl+K to focus search</span>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-3.5 text-slate-400 hover:text-white transition"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </label>
              <div className="grid w-full gap-3 md:w-auto md:grid-cols-2">
                <button className="flex items-center justify-center gap-2 rounded-xl bg-indigo-500/20 px-4 py-3 text-sm font-medium text-white ring-1 ring-indigo-300/40 transition hover:bg-indigo-500/30">
                  <MessageCircle className="h-4 w-4" />
                  Live chat (9am–9pm PT)
                </button>
                <button className="flex items-center justify-center gap-2 rounded-xl bg-white/5 px-4 py-3 text-sm font-medium text-white ring-1 ring-white/10 transition hover:bg-white/10">
                  <Mail className="h-4 w-4" />
                  Email support@gal-x.com
                </button>
              </div>
            </div>

            {/* Search Results */}
            {searchQuery && (
              <div className="rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-6 ring-1 ring-indigo-400/40 backdrop-blur">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Search className="h-5 w-5 text-indigo-300" />
                    Search Results
                    {isSearching && <Loader2 className="h-4 w-4 animate-spin text-indigo-300" />}
                  </h3>
                  <span className="text-sm text-slate-300">
                    {searchResults.length} {searchResults.length === 1 ? 'result' : 'results'}
                  </span>
                </div>
                {searchResults.length > 0 ? (
                  <div className="space-y-3">
                    {searchResults.map((result) => (
                      <button
                        key={result.article.id}
                        onClick={() => handleArticleClick(result.article)}
                        className="w-full text-left rounded-lg border border-white/10 bg-white/5 p-4 transition hover:border-indigo-400/40 hover:bg-slate-900/80"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-[11px] font-semibold text-indigo-100 ring-1 ring-indigo-400/30 uppercase">
                            {result.article.category.replace('-', ' ')}
                          </span>
                          <span className="text-xs text-slate-400">{formatReadingTime(result.article)}</span>
                        </div>
                        <h4 className="text-base font-semibold text-white mb-1">
                          <SearchHighlight text={result.article.title} query={searchQuery} />
                        </h4>
                        <p className="text-sm text-slate-300 leading-relaxed">
                          <SearchHighlight text={result.article.description} query={searchQuery} />
                        </p>
                        {result.highlights.length > 0 && (
                          <div className="mt-2 text-xs text-slate-400 italic">
                            "<SearchHighlight text={result.highlights[0].substring(0, 100) + '...'} query={searchQuery} />"
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                ) : !isSearching && (
                  <p className="text-slate-300">No articles found. Try different keywords.</p>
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
                <div className="rounded-2xl bg-slate-900/60 p-8 ring-1 ring-white/10 backdrop-blur">
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="text-2xl font-semibold text-white flex items-center gap-2">
                      <BookOpenCheck className="h-6 w-6 text-indigo-300" />
                      Popular answers
                    </h2>
                    <span className="rounded-full bg-indigo-500/15 px-4 py-1 text-xs font-semibold text-indigo-200 ring-1 ring-indigo-400/30">
                      Curated weekly
                    </span>
                  </div>
                  {loading ? (
                    <div className="mt-6 flex items-center justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
                    </div>
                  ) : (
                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                      {popularArticles.map((article) => (
                        <button
                          key={article.id}
                          onClick={() => handleArticleClick(article)}
                          className="group text-left rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-indigo-400/40 hover:bg-slate-900/80"
                        >
                          <div className="flex items-center gap-3 text-xs uppercase tracking-[0.15em] text-indigo-200">
                            <span className="rounded-full bg-indigo-500/20 px-3 py-1 text-[11px] font-semibold text-indigo-100 ring-1 ring-indigo-400/30">
                              {article.category.replace('-', ' ')}
                            </span>
                            <span className="text-slate-400">{formatReadingTime(article)}</span>
                          </div>
                          <h3 className="mt-3 text-lg font-semibold text-white">{article.title}</h3>
                          <p className="mt-2 text-sm text-slate-300 leading-relaxed">{article.description}</p>
                          <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-indigo-200">
                            Read article
                            <span className="text-indigo-200 transition group-hover:translate-x-1">→</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-4">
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
              <section className="grid gap-6 lg:grid-cols-2">
                {loading ? (
                  <div className="col-span-2 flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
                  </div>
                ) : (
                  categories.map((category) => {
                    const IconComponent = iconMap[category.icon] || BookOpenCheck;
                    return (
                      <button
                        key={category.id}
                        onClick={() => {
                          setSelectedCategory(selectedCategory === category.id ? null : category.id);
                          navigate(`/support?category=${category.id}`);
                        }}
                        className={`text-left rounded-2xl border p-6 ring-1 backdrop-blur transition ${
                          selectedCategory === category.id
                            ? 'border-indigo-400/60 bg-indigo-500/20 ring-indigo-400/40'
                            : 'border-white/10 bg-slate-900/60 hover:border-indigo-400/40 hover:bg-slate-900/80'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`rounded-lg p-3 ring-1 ${
                            selectedCategory === category.id
                              ? 'bg-indigo-500/30 ring-indigo-400/40'
                              : 'bg-white/5 ring-white/10'
                          }`}>
                            <IconComponent className={`h-6 w-6 ${
                              selectedCategory === category.id ? 'text-indigo-200' : 'text-indigo-200'
                            }`} />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-xl font-semibold text-white">{category.name}</h3>
                            <p className="mt-1 text-sm text-slate-300">{category.description}</p>
                            <div className="mt-3 text-xs text-slate-400">
                              {category.articleCount} {category.articleCount === 1 ? 'article' : 'articles'}
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-indigo-200">
                          View guides
                          <span className="transition">→</span>
                        </div>
                      </button>
                    );
                  })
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
  );
}
