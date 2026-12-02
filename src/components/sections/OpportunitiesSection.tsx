import React, { useState } from 'react';
import {
  Briefcase,
  UserCheck,
  Code2,
  GraduationCap,
  Trophy,
  Wrench,
  BookOpen,
  Bookmark,
  Calendar,
  ArrowRight,
  ArrowUpRight,
  Search,
  X,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { CareerOSState, Opportunity, OpportunityCategory, SectionId } from '../../types/career';
import { toSafeHttpUrl } from '../../utils/url';
import { t } from '../../utils/i18n';

interface OpportunitiesSectionProps {
  state: CareerOSState;
  onToggleSave: (id: string) => void;
  onToggleApply: (id: string) => void;
  onNavigate: (section: SectionId) => void;
  onReloadLive?: () => void;
}

const CATEGORIES: {
  id: OpportunityCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'Internships', label: 'Internships', icon: Briefcase },
  { id: 'Jobs', label: 'Jobs', icon: UserCheck },
  { id: 'Hackathons', label: 'Hackathons', icon: Code2 },
  { id: 'Workshops', label: 'Workshops', icon: Wrench },
  { id: 'Scholarships', label: 'Scholarships', icon: GraduationCap },
  { id: 'Competitions', label: 'Competitions', icon: Trophy },
  { id: 'Training Programmes', label: 'Training', icon: BookOpen },
];

export const OpportunitiesSection: React.FC<OpportunitiesSectionProps> = ({
  state,
  onToggleSave,
  onToggleApply,
  onNavigate,
  onReloadLive,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<OpportunityCategory | 'All'>('All');
  const [savedOnly, setSavedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [inspecting, setInspecting] = useState<Opportunity | null>(null);
  const lang = state.language;

  const q = searchQuery.trim().toLowerCase();
  const filtered = state.opportunities.filter((o) => {
    if (savedOnly && !o.saved) return false;
    if (selectedCategory !== 'All' && o.category !== selectedCategory) return false;
    if (!q) return true;
    return (
      o.title.toLowerCase().includes(q) ||
      o.organization.toLowerCase().includes(q) ||
      o.category.toLowerCase().includes(q) ||
      o.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const savedCount = state.opportunities.filter((o) => o.saved).length;

  return (
    <div className="space-y-6 section-enter">
      {/* Hero Banner */}
      <section className="gold-wave-bg border border-[var(--border-gold)] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            {t(lang, 'opps.title')}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
            {t(lang, 'opps.subtitle')}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSavedOnly(false);
                setSearchQuery('');
              }}
              className="gold-button inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs whitespace-nowrap cursor-pointer"
            >
              <span>{t(lang, 'opps.exploreAll')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              className={`btn-tap inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-medium whitespace-nowrap cursor-pointer ${
                savedOnly
                  ? 'glass-option-active'
                  : 'glass-option text-[var(--text-secondary)]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>
                {t(lang, 'opps.saved')} ({savedCount})
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (onReloadLive) {
                  onReloadLive();
                } else {
                  onNavigate('home');
                }
              }}
              className="glass-option btn-tap inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold text-[var(--gold-accent)] whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t(lang, 'opps.reloadLive')}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Search + 7 Categories */}
      <div className="space-y-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(lang, 'opps.searchPlaceholder')}
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-xs sm:text-sm text-[var(--text-primary)]"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = selectedCategory === cat.id && !savedOnly;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSavedOnly(false);
                  setSelectedCategory((prev) => (prev === cat.id ? 'All' : cat.id));
                }}
                className={`btn-tap rounded-2xl p-3.5 flex flex-col items-center justify-center gap-2 cursor-pointer ${
                  active
                    ? 'glass-option-active'
                    : 'glass-option text-[var(--text-secondary)]'
                }`}
              >
                <Icon className="w-4 h-4 text-[var(--gold-accent)]" />
                <span className="text-xs font-medium whitespace-nowrap">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Opportunities Grid */}
      {filtered.length === 0 ? (
        <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
          No opportunities match your current filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((opp) => {
            const safeUrl = toSafeHttpUrl(opp.applicationUrl);
            return (
              <article
                key={opp.id}
                className="surface-card hover:border-[var(--border-gold)] rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center font-display text-xs font-bold shrink-0 border border-white/15"
                        style={{ backgroundColor: `${opp.logoColor}22`, color: opp.logoColor }}
                      >
                        {opp.logoText}
                      </div>
                      <div className="min-w-0">
                        <h2 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)] leading-snug">
                          {opp.title}
                        </h2>
                        <div className="text-xs text-[var(--text-muted)] mt-1">
                          {opp.organization} · {opp.category} ·{' '}
                          <span className="font-mono text-[var(--gold-accent)] tabular-nums">
                            {opp.matchScore}% Match
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleSave(opp.id)}
                      aria-label={opp.saved ? 'Remove bookmark' : 'Save opportunity'}
                      className={`p-1.5 rounded-lg shrink-0 cursor-pointer ${
                        opp.saved
                          ? 'text-[var(--gold-accent)] bg-[#F5B82E]/15'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${opp.saved ? 'fill-current' : ''}`} />
                    </button>
                  </div>

                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                    Eligibility: {opp.eligibility}
                  </p>

                  <div className="text-xs text-[var(--text-muted)] flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[var(--gold-accent)]" />
                      <span>{opp.verificationStatus}</span>
                    </span>
                    <span className="font-mono text-[var(--text-primary)] tabular-nums">
                      {opp.stipendOrPrize}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] min-w-0">
                    <Calendar className="w-3.5 h-3.5 text-[var(--gold-accent)] shrink-0" />
                    <span className="truncate">{opp.deadline}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[var(--gold-accent)] hover:underline inline-flex items-center gap-1"
                      >
                        <span>{t(lang, 'opps.portal')}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => setInspecting(opp)}
                      className="glass-option btn-tap px-3 py-1.5 rounded-lg text-xs font-medium text-[var(--text-primary)] cursor-pointer"
                    >
                      {t(lang, 'opps.details')}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {inspecting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="surface-card-gold rounded-2xl max-w-lg w-full p-6 space-y-4 section-enter">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  {inspecting.title}
                </h3>
                <div className="text-xs text-[var(--text-muted)] mt-1">
                  {inspecting.organization} · {inspecting.category} · {inspecting.verificationStatus}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspecting(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[var(--text-muted)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)]">
                <div className="text-[var(--text-muted)] flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[var(--gold-accent)]" />
                  <span>Location</span>
                </div>
                <div className="text-[var(--text-primary)] font-medium mt-1">
                  {inspecting.location}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[var(--bg-elevated)]">
                <div className="text-[var(--text-muted)] flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[var(--gold-accent)]" />
                  <span>Schedule / Deadline</span>
                </div>
                <div className="text-[var(--text-primary)] font-medium mt-1">
                  {inspecting.deadline}
                </div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] text-xs">
              <div className="font-semibold text-[var(--gold-accent)]">Eligibility</div>
              <p className="text-[var(--text-primary)] mt-1">{inspecting.eligibility}</p>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {inspecting.description}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2">
              {toSafeHttpUrl(inspecting.applicationUrl) ? (
                <a
                  href={toSafeHttpUrl(inspecting.applicationUrl)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="gold-button px-4 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5"
                >
                  <span>Visit Official Portal</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              ) : (
                <span className="text-xs text-[var(--text-muted)]">
                  Illustrative benchmark listing (no external application link)
                </span>
              )}

              <button
                type="button"
                onClick={() => {
                  onToggleApply(inspecting.id);
                  setInspecting((prev) => (prev ? { ...prev, applied: !prev.applied } : null));
                }}
                className={`btn-tap inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  inspecting.applied
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-300'
                    : 'bg-[var(--bg-elevated)] border-[var(--border-gold)] text-[var(--gold-accent)]'
                }`}
              >
                {inspecting.applied && <CheckCircle2 className="w-4 h-4" />}
                <span>{inspecting.applied ? 'Tracked as Applied' : 'Track Application'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
