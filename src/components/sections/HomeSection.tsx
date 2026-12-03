import React, { useRef, useState } from 'react';
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  ArrowUpRight,
  Plus,
  Send,
  X,
  BarChart3,
  MessageSquareText,
  ChevronRight,
  ChevronLeft,
  Check,
  Globe,
  RefreshCw,
  Search,
  AlertCircle,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import {
  CareerOSState,
  FeedCategory,
  FeedPost,
  LiveFeedCategory,
  LiveFeedResponse,
  SectionId,
} from '../../types/career';
import { ProgressRing } from '../ui/ProgressRing';
import { toSafeHttpUrl } from '../../utils/url';
import { toCleanPlainText } from '../../utils/text';
import { getLiveCategoryLabel, getSectionLabel, t } from '../../utils/i18n';

interface HomeSectionProps {
  state: CareerOSState;
  metrics: {
    roadmapPct: number;
    learningPct: number;
    projectsPct: number;
  };
  liveFeed: LiveFeedResponse | null;
  liveLoading: boolean;
  liveError: string | null;
  activeLiveCategory: LiveFeedCategory;
  onFetchLiveFeed: (category: LiveFeedCategory, query?: string) => void;
  onReloadCommunityPosts: () => void;
  onAskAuraAboutItem: (prompt: string) => void;
  createPostOpen: boolean;
  onCloseCreatePost: () => void;
  onOpenCreatePost: () => void;
  onCreatePost: (post: { title: string; category: FeedCategory; content: string; details: string }) => void;
  onToggleLike: (postId: string) => void;
  onToggleSavePost: (postId: string) => void;
  onSharePost: (postId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onNavigate: (section: SectionId) => void;
}

const LIVE_CATEGORIES: LiveFeedCategory[] = [
  'All Live Programs',
  'Government Jobs',
  'Private Jobs',
  'Internships',
  'Scholarships',
  'Research & Fellowships',
  'Hackathons & Tech News',
];

const DIRECT_WEB_SOURCES = [
  { label: 'Google News', url: 'https://news.google.com/' },
  { label: 'LinkedIn Jobs', url: 'https://www.linkedin.com/jobs/' },
  { label: 'Wikipedia', url: 'https://www.wikipedia.org/' },
  { label: 'NCS Gov Portal', url: 'https://www.ncs.gov.in/' },
  { label: 'AICTE Internships', url: 'https://internship.aicte-india.org/' },
  { label: 'NSP Scholarships', url: 'https://scholarships.gov.in/' },
];

const FEED_FILTERS: ('All' | FeedCategory | 'Saved')[] = [
  'All',
  'Skill Updates',
  'Learning',
  'Student Projects',
  'Hackathons',
  'Career News',
  'Engineering & Tech',
  'Internships',
  'Scholarships',
  'Workshops',
  'Saved',
];

export const HomeSection: React.FC<HomeSectionProps> = ({
  state,
  metrics,
  liveFeed,
  liveLoading,
  liveError,
  activeLiveCategory,
  onFetchLiveFeed,
  onReloadCommunityPosts,
  onAskAuraAboutItem,
  createPostOpen,
  onCloseCreatePost,
  onOpenCreatePost,
  onCreatePost,
  onToggleLike,
  onToggleSavePost,
  onSharePost,
  onAddComment,
  onNavigate,
}) => {
  const [feedMode, setFeedMode] = useState<'live' | 'community'>('live');
  const [liveQuery, setLiveQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'All' | FeedCategory | 'Saved'>('All');
  const [expandedCommentPostId, setExpandedCommentPostId] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState('');
  const [detailPost, setDetailPost] = useState<FeedPost | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [reloadingCommunity, setReloadingCommunity] = useState(false);
  const [communityReloadTime, setCommunityReloadTime] = useState<string | null>(null);

  const sliderRef = useRef<HTMLDivElement>(null);

  // Create Post form state
  const [postTitle, setPostTitle] = useState('');
  const [postCategory, setPostCategory] = useState<FeedCategory>('Student Projects');
  const [postContent, setPostContent] = useState('');
  const [postDetails, setPostDetails] = useState('');

  const lang = state.language;

  const filteredPosts = state.feedPosts.filter((p) => {
    if (selectedFilter === 'All') return true;
    if (selectedFilter === 'Saved') return p.saved;
    return p.category === selectedFilter;
  });

  const handleLiveSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFetchLiveFeed(activeLiveCategory, liveQuery.trim());
  };

  const handleReloadCommunity = () => {
    setReloadingCommunity(true);
    onReloadCommunityPosts();
    setTimeout(() => {
      setReloadingCommunity(false);
      setCommunityReloadTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 360);
  };

  const scrollSlider = (direction: -1 | 1) => {
    if (!sliderRef.current) return;
    sliderRef.current.scrollBy({ left: direction * 310, behavior: 'smooth' });
  };

  const handleShare = (post: FeedPost) => {
    onSharePost(post.id);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${post.title} — ${post.content}`).catch(() => undefined);
    }
    setCopiedId(post.id);
    setTimeout(() => setCopiedId((prev) => (prev === post.id ? null : prev)), 1800);
  };

  const handleSubmitComment = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (!commentDraft.trim()) return;
    onAddComment(postId, commentDraft.trim());
    setCommentDraft('');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle.trim() || !postContent.trim()) return;
    onCreatePost({
      title: postTitle.trim(),
      category: postCategory,
      content: postContent.trim(),
      details: postDetails.trim() || postContent.trim(),
    });
    setPostTitle('');
    setPostContent('');
    setPostDetails('');
    setFeedMode('community');
    onCloseCreatePost();
  };

  const nextMilestone =
    state.milestones.find((m) => m.status === 'in-progress') ||
    state.milestones.find((m) => m.status === 'locked');

  const hasUserProgress =
    metrics.roadmapPct > 0 ||
    metrics.learningPct > 0 ||
    metrics.projectsPct > 0 ||
    state.projects.length > 0 ||
    state.skills.length > 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start section-enter min-w-0">
      {/* Main Activity Feed Column */}
      <div className="lg:col-span-8 min-w-0 space-y-5">
        {/* Glass Live Internet Feed vs Community Feed Switcher */}
        <div className="surface-card rounded-2xl p-1.5 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setFeedMode('live')}
            className={`btn-tap py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
              feedMode === 'live'
                ? 'gold-button'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Globe className="w-4 h-4 shrink-0" />
            <span className="truncate">{t(lang, 'home.liveTab')}</span>
          </button>

          <button
            type="button"
            onClick={() => setFeedMode('community')}
            className={`btn-tap py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
              feedMode === 'community'
                ? 'gold-button'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span className="truncate">{t(lang, 'home.communityTab')}</span>
          </button>
        </div>

        {/* LIVE INTERNET FEED */}
        {feedMode === 'live' && (
          <div className="space-y-4 min-w-0">
            {/* Windows Glass Live Pull Control Surface */}
            <section className="surface-card-gold rounded-3xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[var(--gold-accent)] shrink-0" />
                    <h1 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                      {t(lang, 'home.liveHeading')}
                    </h1>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    {t(lang, 'home.liveSubtitle')}
                    {liveFeed?.fetchedAt ? ` · ${liveFeed.fetchedAt}` : ''}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={liveLoading}
                  onClick={() => onFetchLiveFeed(activeLiveCategory, liveQuery.trim())}
                  className="btn-tap glass-option-active inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-[var(--text-primary)] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-[var(--gold-accent)] ${liveLoading ? 'animate-spin' : ''}`} />
                  <span>{liveLoading ? t(lang, 'home.reloading') : t(lang, 'home.refresh')}</span>
                </button>
              </div>

              {/* Live Query Bar */}
              <form onSubmit={handleLiveSearchSubmit} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={liveQuery}
                    onChange={(e) => setLiveQuery(e.target.value)}
                    placeholder={t(lang, 'home.searchPlaceholder')}
                    className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={liveLoading}
                  className="gold-button h-10 px-4 rounded-xl text-xs whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
                >
                  {t(lang, 'home.fetchLive')}
                </button>
              </form>

              {/* Windows Glass Category Options Slider */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {LIVE_CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    disabled={liveLoading}
                    onClick={() => onFetchLiveFeed(cat, liveQuery.trim())}
                    className={`btn-tap px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${
                      activeLiveCategory === cat
                        ? 'gold-button'
                        : 'glass-option text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {getLiveCategoryLabel(lang, cat)}
                  </button>
                ))}
              </div>

              {/* Direct Verified Web Portals */}
              <div className="pt-2.5 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                <span className="text-[var(--text-muted)] font-medium">{t(lang, 'home.directPortals')}</span>
                {DIRECT_WEB_SOURCES.map((portal) => (
                  <a
                    key={portal.label}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--gold-accent)] hover:underline font-medium"
                  >
                    <span>{portal.label}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </section>

            {/* Live Error State */}
            {liveError && (
              <div
                role="alert"
                className="surface-card rounded-2xl p-4 border border-red-500/35 bg-red-500/10 text-xs text-red-600 dark:text-red-300 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{liveError}</span>
                </div>
                <button
                  type="button"
                  disabled={liveLoading}
                  onClick={() => onFetchLiveFeed(activeLiveCategory, liveQuery.trim())}
                  className="px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/35 text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t(lang, 'common.retry')}
                </button>
              </div>
            )}

            {/* Loading Skeleton */}
            {liveLoading && (
              <div className="space-y-3">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="surface-card rounded-2xl p-5 space-y-3 animate-pulse">
                    <div className="h-3 w-48 rounded bg-[var(--bg-elevated)]" />
                    <div className="h-5 w-3/4 rounded bg-[var(--bg-elevated)]" />
                    <div className="h-3 w-full rounded bg-[var(--bg-elevated)]" />
                    <div className="h-3 w-5/6 rounded bg-[var(--bg-elevated)]" />
                  </div>
                ))}
              </div>
            )}

            {/* Windows Glass Live Information Slider */}
            {!liveLoading && liveFeed && liveFeed.items.length > 0 && (
              <section className="space-y-3 min-w-0">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
                      {t(lang, 'home.liveSliderTitle')}
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">{t(lang, 'home.liveSliderSub')}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => scrollSlider(-1)}
                      aria-label="Slide left"
                      className="btn-tap glass-option w-8 h-8 rounded-xl flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollSlider(1)}
                      aria-label="Slide right"
                      className="btn-tap glass-option w-8 h-8 rounded-xl flex items-center justify-center text-[var(--text-primary)] cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div ref={sliderRef} className="glass-slider-track max-w-full min-w-0">
                  {liveFeed.items.slice(0, 6).map((item) => {
                    const safeUrl = toSafeHttpUrl(item.url);
                    const cleanCategory = toCleanPlainText(item.category);
                    const cleanSource = toCleanPlainText(item.sourceName);
                    const cleanTitle = toCleanPlainText(item.title);
                    const cleanSummary = toCleanPlainText(item.summary);
                    return (
                      <article
                        key={`slide-${item.id}`}
                        className="glass-slider-card rounded-2xl p-4 w-[275px] sm:w-[300px] shrink-0 flex flex-col justify-between gap-3 overflow-hidden"
                      >
                        <div className="space-y-2 min-w-0">
                          <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-1.5 truncate">
                            <span className="font-semibold text-[var(--gold-accent)] truncate">
                              {cleanCategory}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{cleanSource}</span>
                          </div>
                          <h3 className="font-display text-sm font-bold text-[var(--text-primary)] line-clamp-2 leading-snug break-words">
                            {cleanTitle}
                          </h3>
                          {cleanSummary && (
                            <p className="text-xs text-[var(--text-secondary)] line-clamp-3 leading-relaxed break-words">
                              {cleanSummary}
                            </p>
                          )}
                        </div>

                        <div className="pt-2.5 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              onAskAuraAboutItem(
                                `Explain this live program in detail and tell me how to prepare or apply: "${cleanTitle}" (${cleanSource}).`
                              )
                            }
                            className="btn-tap glass-option px-2.5 py-1.5 rounded-lg text-[11px] font-medium text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Sparkles className="w-3 h-3 text-[var(--gold-accent)]" />
                            <span>{t(lang, 'home.askAura')}</span>
                          </button>

                          {safeUrl && (
                            <a
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--gold-accent)] hover:underline whitespace-nowrap"
                            >
                              <span>{t(lang, 'opps.portal')}</span>
                              <ArrowUpRight className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Full Live Results Stream */}
            {!liveLoading && liveFeed && liveFeed.items.length > 0 && (
              <div className="space-y-4 min-w-0">
                {liveFeed.items.map((item) => {
                  const safeUrl = toSafeHttpUrl(item.url);
                  const cleanCategory = toCleanPlainText(item.category);
                  const cleanSource = toCleanPlainText(item.sourceName);
                  const cleanStatus = toCleanPlainText(item.statusNote);
                  const cleanTitle = toCleanPlainText(item.title);
                  const cleanSummary = toCleanPlainText(item.summary);
                  const cleanDetails = toCleanPlainText(item.details);
                  return (
                    <article key={item.id} className="surface-card rounded-2xl p-5 space-y-3 min-w-0 overflow-hidden">
                      <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 flex-wrap">
                        <span className="font-semibold text-[var(--gold-accent)]">
                          {cleanCategory}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[var(--text-primary)]">
                          {cleanSource}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{cleanStatus}</span>
                      </div>

                      <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)] leading-snug break-words">
                        {cleanTitle}
                      </h2>

                      {cleanSummary && (
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed break-words">
                          {cleanSummary}
                        </p>
                      )}

                      {cleanDetails && (
                        <div className="glass-option p-3 rounded-xl text-xs text-[var(--text-secondary)] leading-relaxed break-words">
                          {cleanDetails}
                        </div>
                      )}

                      <div className="pt-2.5 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onAskAuraAboutItem(
                              `Explain this live program in detail and tell me how to prepare or apply: "${cleanTitle}" (${cleanSource}).`
                            )
                          }
                          className="btn-tap glass-option inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-[var(--text-primary)] cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[var(--gold-accent)]" />
                          <span>{t(lang, 'home.askAura')}</span>
                        </button>

                        {safeUrl && (
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-[var(--gold-accent)] hover:underline whitespace-nowrap"
                          >
                            <span>{t(lang, 'home.openSource')}</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}

                {/* Verified Grounded Source Links Box */}
                {liveFeed.sources.length > 0 && (
                  <section className="surface-card rounded-2xl p-5 space-y-2.5 min-w-0 overflow-hidden">
                    <h3 className="font-display text-xs font-bold text-[var(--text-muted)]">
                      {t(lang, 'home.verifiedSources')}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {liveFeed.sources.map((src) => {
                        const safe = toSafeHttpUrl(src.uri);
                        if (!safe) return null;
                        return (
                          <a
                            key={safe}
                            href={safe}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="glass-option p-2.5 rounded-xl flex items-center justify-between gap-2 text-xs text-[var(--text-primary)] min-w-0"
                          >
                            <span className="truncate">{toCleanPlainText(src.title)}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-[var(--gold-accent)] shrink-0" />
                          </a>
                        );
                      })}
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* Initial Prompt if not yet loaded and no error */}
            {!liveLoading && !liveError && (!liveFeed || liveFeed.items.length === 0) && (
              <div className="surface-card rounded-2xl p-8 text-center space-y-3">
                <Globe className="w-7 h-7 text-[var(--gold-accent)] mx-auto" />
                <div className="font-display text-base font-bold text-[var(--text-primary)]">
                  {t(lang, 'home.readyLiveTitle')}
                </div>
                <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
                  {t(lang, 'home.readyLiveDesc')}
                </p>
                <button
                  type="button"
                  onClick={() => onFetchLiveFeed(activeLiveCategory, liveQuery.trim())}
                  className="gold-button px-5 py-2.5 rounded-xl text-xs cursor-pointer"
                >
                  {t(lang, 'home.loadLiveNow')}
                </button>
              </div>
            )}
          </div>
        )}

        {/* COMMUNITY FEED */}
        {feedMode === 'community' && (
          <div className="space-y-4">
            {/* Compact Glass Composer + Reload Bar */}
            <section className="surface-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={onOpenCreatePost}
                className="flex-1 min-w-[180px] text-left h-11 px-4 rounded-full glass-option text-xs sm:text-sm text-[var(--text-muted)] cursor-pointer truncate"
              >
                {t(lang, 'home.sharePlaceholder')}
              </button>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleReloadCommunity}
                  disabled={reloadingCommunity}
                  className="btn-tap glass-option h-10 px-3.5 rounded-full text-xs font-medium text-[var(--text-primary)] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 text-[var(--gold-accent)] ${
                      reloadingCommunity ? 'animate-spin' : ''
                    }`}
                  />
                  <span>{t(lang, 'home.reloadPosts')}</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenCreatePost}
                  className="gold-button h-10 px-4 rounded-full text-xs inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t(lang, 'home.postBtn')}</span>
                </button>
              </div>

              {communityReloadTime && (
                <div className="w-full text-[11px] text-[var(--text-muted)] tabular-nums">
                  {t(lang, 'home.reloadedNotice')} · {communityReloadTime}
                </div>
              )}
            </section>

            {/* Glass Category Filter Slider */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {FEED_FILTERS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedFilter(cat)}
                  className={`btn-tap px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedFilter === cat
                      ? 'gold-button'
                      : 'glass-option text-[var(--text-secondary)]'
                  }`}
                >
                  {cat === 'All' ? t(lang, 'common.all') : cat}
                </button>
              ))}
            </div>

            {/* Feed Stream */}
            {filteredPosts.length === 0 ? (
              <div className="surface-card rounded-2xl p-10 text-center space-y-2.5">
                <div className="font-display text-base font-bold text-[var(--text-primary)]">
                  {t(lang, 'home.noUpdates')}
                </div>
                <p className="text-xs text-[var(--text-muted)]">{t(lang, 'home.noUpdatesHint')}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredPosts.map((post) => {
                  const commentsOpen = expandedCommentPostId === post.id;
                  const safeExternalUrl = toSafeHttpUrl(post.externalUrl);
                  return (
                    <article key={post.id} className="surface-card rounded-2xl p-5 space-y-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 flex-wrap">
                            <span className="font-semibold text-[var(--text-primary)]">
                              {post.author}
                            </span>
                            {post.authorRole && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{post.authorRole}</span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span>{post.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">{post.time}</span>
                          </div>
                          <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)] mt-1.5 leading-snug">
                            {post.title}
                          </h2>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleSavePost(post.id)}
                          aria-label={post.saved ? 'Remove bookmark' : 'Save post'}
                          className={`btn-tap p-2 rounded-xl transition-colors shrink-0 cursor-pointer ${
                            post.saved
                              ? 'glass-option-active text-[var(--gold-accent)]'
                              : 'glass-option text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <Bookmark className={`w-4 h-4 ${post.saved ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {post.content}
                      </p>

                      <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onToggleLike(post.id)}
                            className={`btn-tap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                              post.liked
                                ? 'glass-option-active text-[var(--gold-accent)]'
                                : 'glass-option text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${post.liked ? 'fill-current' : ''}`} />
                            <span className="font-mono tabular-nums">{post.likes}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedCommentPostId((prev) => (prev === post.id ? null : post.id))
                            }
                            className="btn-tap glass-option inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span className="font-mono tabular-nums">{post.comments.length}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleShare(post)}
                            className="btn-tap glass-option inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            {copiedId === post.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                                <span className="text-emerald-600 dark:text-emerald-400">
                                  {t(lang, 'home.copied')}
                                </span>
                              </>
                            ) : (
                              <>
                                <Share2 className="w-3.5 h-3.5" />
                                <span className="font-mono tabular-nums">{post.shares}</span>
                              </>
                            )}
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          {safeExternalUrl && (
                            <a
                              href={safeExternalUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-[var(--gold-accent)] hover:underline whitespace-nowrap"
                            >
                              <span>{t(lang, 'opps.portal')}</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => setDetailPost(post)}
                            className="btn-tap glass-option px-3 py-1.5 rounded-xl text-xs font-medium text-[var(--text-primary)] whitespace-nowrap cursor-pointer"
                          >
                            {t(lang, 'home.viewDetails')}
                          </button>
                        </div>
                      </div>

                      {commentsOpen && (
                        <div className="pt-3 border-t border-[var(--border-hairline)] space-y-3">
                          {post.comments.length > 0 && (
                            <div className="space-y-2">
                              {post.comments.map((c) => (
                                <div key={c.id} className="glass-option p-3 rounded-xl text-xs space-y-1">
                                  <div className="flex items-center justify-between text-[var(--text-muted)]">
                                    <span className="font-semibold text-[var(--text-primary)]">
                                      {c.author}
                                    </span>
                                    <span>{c.time}</span>
                                  </div>
                                  <p className="text-[var(--text-secondary)]">{c.text}</p>
                                </div>
                              ))}
                            </div>
                          )}

                          <form
                            onSubmit={(e) => handleSubmitComment(e, post.id)}
                            className="flex items-center gap-2"
                          >
                            <input
                              type="text"
                              value={commentDraft}
                              onChange={(e) => setCommentDraft(e.target.value)}
                              placeholder={t(lang, 'home.commentPlaceholder')}
                              className="flex-1 h-9 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-xs text-[var(--text-primary)]"
                            />
                            <button
                              type="submit"
                              aria-label="Post comment"
                              className="gold-button w-9 h-9 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" />
                            </button>
                          </form>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Career Clarity Rail */}
      <aside className="lg:col-span-4 min-w-0 space-y-5 lg:sticky lg:top-20">
        {/* Progress Card — shown strictly only after the user records real progress */}
        {hasUserProgress ? (
          <section className="surface-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[var(--gold-accent)]" />
                <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {t(lang, 'home.yourProgress')}
                </h2>
              </div>
              {state.profile.careerGoal && (
                <span className="text-xs text-[var(--text-muted)] truncate max-w-[140px]">
                  {state.profile.careerGoal}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <ProgressRing
                value={metrics.roadmapPct}
                size={68}
                strokeWidth={5.5}
                label={getSectionLabel(lang, 'roadmap')}
              />
              <ProgressRing
                value={metrics.learningPct}
                size={68}
                strokeWidth={5.5}
                label={getSectionLabel(lang, 'learn')}
              />
              <ProgressRing
                value={metrics.projectsPct}
                size={68}
                strokeWidth={5.5}
                label={getSectionLabel(lang, 'projects')}
              />
            </div>

            <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-[var(--gold-accent)]">
                  {t(lang, 'home.nextMilestone')}
                </div>
                <div className="text-xs font-semibold text-[var(--text-primary)] truncate mt-0.5">
                  {nextMilestone ? nextMilestone.title : t(lang, 'home.allMilestonesDone')}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="btn-tap glass-option p-2 rounded-xl text-[var(--gold-accent)] cursor-pointer"
                aria-label="Open Roadmap"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </section>
        ) : (
          <section className="surface-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[var(--gold-accent)]" />
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                {t(lang, 'home.freshWorkspace')}
              </h2>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {t(lang, 'home.freshWorkspaceDesc')}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('discover')}
              className="btn-tap glass-option w-full py-2 rounded-xl text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
            >
              {t(lang, 'home.startExploring')}
            </button>
          </section>
        )}

        {/* Minimalist AURA Tab Launch Card (Character stays strictly inside AURA tab) */}
        <section className="surface-card-gold rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl glass-option-active flex items-center justify-center shrink-0">
              <MessageSquareText className="w-4 h-4 text-[var(--gold-accent)]" />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                {t(lang, 'home.auraCardTitle')}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">{t(lang, 'home.auraCardSub')}</p>
            </div>
          </div>

          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            {t(lang, 'home.auraCardDesc')}
          </p>

          <button
            type="button"
            onClick={() => onNavigate('aura')}
            className="gold-button w-full py-2.5 rounded-xl text-xs cursor-pointer"
          >
            {t(lang, 'home.openAuraTab')}
          </button>
        </section>

        {/* Quick Career Journey Links */}
        <section className="surface-card rounded-2xl p-5 space-y-2">
          <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
            {t(lang, 'home.careerJourney')}
          </h3>
          {(['discover', 'learn', 'projects', 'identity', 'opportunities'] as SectionId[]).map(
            (section) => (
              <button
                key={section}
                type="button"
                onClick={() => onNavigate(section)}
                className="btn-tap glass-option w-full py-2 px-3 rounded-xl flex items-center justify-between text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <span>{getSectionLabel(lang, section)}</span>
                <ChevronRight className="w-3.5 h-3.5 text-[var(--gold-accent)]" />
              </button>
            )
          )}
        </section>
      </aside>

      {/* Post Details Modal */}
      {detailPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md">
          <div className="surface-card-gold rounded-3xl max-w-lg w-full p-6 space-y-4 section-enter">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-[var(--text-muted)]">
                  {detailPost.author} · {detailPost.category} · {detailPost.time}
                </div>
                <h3 className="font-display text-lg font-bold text-[var(--text-primary)] mt-1">
                  {detailPost.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailPost(null)}
                aria-label={t(lang, 'common.close')}
                className="glass-option p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {detailPost.content}
            </p>
            <div className="glass-option p-4 rounded-xl text-xs text-[var(--text-secondary)] leading-relaxed">
              {detailPost.details}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              {detailPost.targetSection && (
                <button
                  type="button"
                  onClick={() => {
                    onNavigate(detailPost.targetSection!);
                    setDetailPost(null);
                  }}
                  className="gold-button px-4 py-2 rounded-xl text-xs cursor-pointer"
                >
                  {getSectionLabel(lang, detailPost.targetSection)}
                </button>
              )}
              <button
                type="button"
                onClick={() => setDetailPost(null)}
                className="glass-option px-4 py-2 rounded-xl text-xs font-medium text-[var(--text-primary)] cursor-pointer"
              >
                {t(lang, 'common.close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Post Modal */}
      {createPostOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md">
          <div className="surface-card-gold rounded-3xl max-w-lg w-full p-6 space-y-4 section-enter">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                {t(lang, 'home.createPostTitle')}
              </h3>
              <button
                type="button"
                onClick={onCloseCreatePost}
                aria-label={t(lang, 'common.close')}
                className="glass-option p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                  {t(lang, 'home.category')}
                </label>
                <select
                  value={postCategory}
                  onChange={(e) => setPostCategory(e.target.value as FeedCategory)}
                  className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                >
                  {FEED_FILTERS.filter((c) => c !== 'All' && c !== 'Saved').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                  {t(lang, 'home.headline')}
                </label>
                <input
                  type="text"
                  required
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                  {t(lang, 'home.summary')}
                </label>
                <textarea
                  required
                  rows={3}
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                  {t(lang, 'home.detailsOptional')}
                </label>
                <textarea
                  rows={2}
                  value={postDetails}
                  onChange={(e) => setPostDetails(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onCloseCreatePost}
                  className="glass-option px-4 py-2 rounded-xl text-xs font-medium text-[var(--text-secondary)] cursor-pointer"
                >
                  {t(lang, 'common.cancel')}
                </button>
                <button type="submit" className="gold-button px-5 py-2 rounded-xl text-xs cursor-pointer">
                  {t(lang, 'home.publishPost')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
