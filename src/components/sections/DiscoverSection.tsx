import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Zap,
  Car,
  Cpu,
  Settings,
  Sun,
  Activity,
  Plus,
  Check,
  X,
  Search,
  Building2,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { CareerOSState, CareerPath, SectionId } from '../../types/career';
import { ALL_INTEREST_OPTIONS, CAREER_PATHS } from '../../data/initialData';
import { ProgressRing } from '../ui/ProgressRing';
import { t } from '../../utils/i18n';

interface DiscoverSectionProps {
  state: CareerOSState;
  onToggleInterest: (interest: string) => void;
  onAddInterest: (interest: string) => void;
  onSetCareerGoal: (goal: string) => void;
  onCompleteAssessment: () => void;
  onNavigate: (section: SectionId) => void;
}

const CareerIcon: React.FC<{ icon: CareerPath['icon']; className?: string }> = ({
  icon,
  className = 'w-6 h-6 text-[var(--gold-accent)]',
}) => {
  switch (icon) {
    case 'zap':
      return <Zap className={className} />;
    case 'car':
      return <Car className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'settings':
      return <Settings className={className} />;
    case 'sun':
      return <Sun className={className} />;
    case 'activity':
      return <Activity className={className} />;
  }
};

export const DiscoverSection: React.FC<DiscoverSectionProps> = ({
  state,
  onToggleInterest,
  onAddInterest,
  onSetCareerGoal,
  onCompleteAssessment,
  onNavigate,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [addingInterest, setAddingInterest] = useState(false);
  const [customInterest, setCustomInterest] = useState('');
  const [selectedCareer, setSelectedCareer] = useState<CareerPath | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState<string>('All');
  const [preferredWorkStyle, setPreferredWorkStyle] = useState('Core Engineering & R&D');
  const sliderRef = useRef<HTMLDivElement>(null);
  const lang = state.language;

  const scrollSlider = (dir: -1 | 1) => {
    if (!sliderRef.current) return;
    sliderRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  const industries = useMemo(
    () => ['All', ...Array.from(new Set(CAREER_PATHS.map((c) => c.industry)))],
    []
  );

  const rankedCareers = useMemo(() => {
    const userSet = new Set(state.profile.interests.map((i) => i.toLowerCase()));
    return CAREER_PATHS.map((career) => {
      const overlap = career.tags.filter((t) => userSet.has(t.toLowerCase())).length;
      const score = Math.min(98, Math.max(62, career.baseMatch - 6 + overlap * 3));
      return { ...career, computedMatch: score };
    }).sort((a, b) => b.computedMatch - a.computedMatch);
  }, [state.profile.interests]);

  const filteredCareers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rankedCareers.filter((c) => {
      if (industryFilter !== 'All' && c.industry !== industryFilter) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.domain.toLowerCase().includes(q) ||
        c.jobRoles.some((r) => r.toLowerCase().includes(q)) ||
        c.keySkills.some((s) => s.toLowerCase().includes(q)) ||
        c.emergingTech.some((e) => e.toLowerCase().includes(q))
      );
    });
  }, [rankedCareers, searchQuery, industryFilter]);

  const topMatch = rankedCareers[0];

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInterest.trim()) return;
    onAddInterest(customInterest.trim());
    setCustomInterest('');
    setAddingInterest(false);
  };

  return (
    <div className="space-y-6 section-enter">
      {/* Hero Banner */}
      <section className="gold-wave-bg border border-[var(--border-gold)] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            {t(lang, 'discover.title')}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
            {t(lang, 'discover.subtitle')}
          </p>
          <button
            type="button"
            onClick={() => {
              setWizardOpen((v) => !v);
              setStep(1);
            }}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full gold-button text-sm whitespace-nowrap cursor-pointer"
          >
            <span>
              {wizardOpen ? t(lang, 'discover.hideAnalysis') : t(lang, 'discover.startAnalysis')}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-4 surface-card rounded-2xl p-4 shrink-0">
          <ProgressRing value={topMatch.computedMatch} size={74} strokeWidth={6} />
          <div>
            <div className="text-xs font-semibold text-[var(--gold-accent)]">
              {t(lang, 'discover.topMatch')}
            </div>
            <div className="font-display text-sm font-bold text-[var(--text-primary)] mt-0.5">
              {topMatch.title}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">{topMatch.industry}</div>
          </div>
        </div>
      </section>

      {/* Windows Glass Career Options Slider */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
            {t(lang, 'discover.sliderTitle')}
          </h2>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollSlider(-1)}
              aria-label="Scroll left"
              className="glass-option w-8 h-8 rounded-xl flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollSlider(1)}
              aria-label="Scroll right"
              className="glass-option w-8 h-8 rounded-xl flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div ref={sliderRef} className="glass-slider-track">
          {rankedCareers.map((career) => {
            const isGoal = state.profile.careerGoal === career.title;
            return (
              <button
                key={`slide-${career.id}`}
                type="button"
                onClick={() => setSelectedCareer(career)}
                className={`glass-slider-card w-[270px] sm:w-[300px] rounded-2xl p-4 text-left flex flex-col justify-between gap-3 cursor-pointer ${
                  isGoal ? 'border-[var(--border-gold)]' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-[#F5B82E]/15 border border-[var(--border-gold)] flex items-center justify-center shrink-0">
                    <CareerIcon icon={career.icon} className="w-5 h-5 text-[var(--gold-accent)]" />
                  </div>
                  <span className="font-mono text-xs font-bold text-[var(--gold-accent)] tabular-nums">
                    {career.computedMatch}%
                  </span>
                </div>
                <div>
                  <div className="font-display text-sm font-bold text-[var(--text-primary)] truncate">
                    {career.title}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                    {career.industry} · {career.demand}
                  </div>
                </div>
                <div className="text-[11px] font-semibold text-[var(--gold-accent)] inline-flex items-center gap-1">
                  <span>{t(lang, 'discover.explorePath')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Expandable 4-Step Fit Analysis */}
      {wizardOpen && (
        <section className="surface-card rounded-2xl p-5 sm:p-6 space-y-5 section-enter">
          <div className="grid grid-cols-4 gap-2">
            {[
              { num: 1 as const, label: 'Interests' },
              { num: 2 as const, label: 'Skills' },
              { num: 3 as const, label: 'Preferences' },
              { num: 4 as const, label: 'Results' },
            ].map((item) => {
              const active = step === item.num;
              const completed = step > item.num;
              return (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => setStep(item.num)}
                  className="flex flex-col items-center gap-1.5 text-center cursor-pointer"
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-semibold tabular-nums transition-all ${
                      active
                        ? 'gold-button'
                        : completed
                        ? 'bg-[#F5B82E]/20 border border-[#F5B82E] text-[var(--gold-accent)]'
                        : 'bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[var(--text-muted)]'
                    }`}
                  >
                    {completed ? <Check className="w-3.5 h-3.5" /> : item.num}
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      active ? 'text-[var(--gold-accent)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-[var(--border-hairline)]">
            {step === 1 && (
              <div className="flex flex-wrap gap-2">
                {ALL_INTEREST_OPTIONS.map((interest) => {
                  const selected = state.profile.interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => onToggleInterest(interest)}
                      className={`btn-tap px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                        selected
                          ? 'glass-option-active'
                          : 'glass-option text-[var(--text-secondary)]'
                      }`}
                    >
                      {selected ? '✓ ' : '+ '}
                      {interest}
                    </button>
                  );
                })}
              </div>
            )}

            {step === 2 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {state.skills.map((skill) => (
                  <div
                    key={skill.id}
                    className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] flex items-center justify-between"
                  >
                    <div>
                      <div className="text-sm font-medium text-[var(--text-primary)]">
                        {skill.name}
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">{skill.category}</div>
                    </div>
                    <span className="font-mono text-sm font-semibold text-[var(--gold-accent)] tabular-nums">
                      {skill.level}%
                    </span>
                  </div>
                ))}
              </div>
            )}

            {step === 3 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  'Core Engineering & R&D',
                  'Government / PSU Utilities',
                  'Fast-Growth EV & CleanTech Startups',
                ].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setPreferredWorkStyle(opt)}
                    className={`btn-tap p-4 rounded-xl text-left text-sm font-medium border cursor-pointer ${
                      preferredWorkStyle === opt
                        ? 'bg-[#F5B82E]/15 border-[#F5B82E] text-[var(--gold-accent)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {step === 4 && (
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-gold)]">
                <div className="flex items-center gap-4">
                  <ProgressRing value={topMatch.computedMatch} size={64} strokeWidth={5.5} />
                  <div>
                    <div className="text-xs text-[var(--gold-accent)] font-semibold">
                      Recommended Top Fit
                    </div>
                    <div className="font-display text-lg font-bold text-[var(--text-primary)]">
                      {topMatch.title}
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {preferredWorkStyle} · {topMatch.industry}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSetCareerGoal(topMatch.title);
                    onCompleteAssessment();
                    setWizardOpen(false);
                  }}
                  className="gold-button px-4 py-2.5 rounded-xl text-xs whitespace-nowrap cursor-pointer"
                >
                  Set Active Goal
                </button>
              </div>
            )}

            <div className="mt-4 flex items-center justify-between">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : s))}
                className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-secondary)] disabled:opacity-40 cursor-pointer"
              >
                Previous
              </button>
              {step < 4 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => ((s + 1) as 1 | 2 | 3 | 4))}
                  className="gold-button px-4 py-2 rounded-xl text-xs cursor-pointer"
                >
                  Next Step
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onCompleteAssessment();
                    setWizardOpen(false);
                  }}
                  className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-gold)] text-xs font-semibold text-[var(--gold-accent)] cursor-pointer"
                >
                  Finish
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Your Interests Bar */}
      <section className="surface-card rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
            {t(lang, 'discover.selectedInterests')}
          </h2>
          <button
            type="button"
            onClick={() => setAddingInterest((v) => !v)}
            className="glass-option btn-tap inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium text-[var(--gold-accent)] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t(lang, 'discover.addInterest')}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {state.profile.interests.map((interest) => (
            <button
              key={interest}
              type="button"
              onClick={() => onToggleInterest(interest)}
              title="Click to remove"
              className="glass-option btn-tap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-[var(--text-primary)] cursor-pointer"
            >
              <span>{interest}</span>
              <X className="w-3 h-3 text-[var(--text-muted)]" />
            </button>
          ))}
        </div>

        {addingInterest && (
          <form onSubmit={handleAddCustom} className="flex items-center gap-2 pt-1">
            <input
              type="text"
              value={customInterest}
              onChange={(e) => setCustomInterest(e.target.value)}
              placeholder="Add topic (e.g., Smart Grids, Robotics)..."
              className="flex-1 h-9 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
            />
            <button type="submit" className="gold-button h-9 px-4 rounded-xl text-xs cursor-pointer">
              {t(lang, 'common.save')}
            </button>
          </form>
        )}
      </section>

      {/* Search & Industry Filter Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(lang, 'discover.searchPlaceholder')}
            className="w-full h-10 pl-10 pr-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-xs sm:text-sm text-[var(--text-primary)]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {industries.map((ind) => (
            <button
              key={ind}
              type="button"
              onClick={() => setIndustryFilter(ind)}
              className={`btn-tap px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                industryFilter === ind
                  ? 'glass-option-active'
                  : 'glass-option text-[var(--text-secondary)]'
              }`}
            >
              {ind === 'All' ? t(lang, 'common.all') : ind}
            </button>
          ))}
        </div>
      </div>

      {/* Career Exploration Cards */}
      {filteredCareers.length === 0 ? (
        <div className="surface-card rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">
          No career paths match &ldquo;{searchQuery}&rdquo;. Try clearing your search filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredCareers.map((career) => {
            const isGoal = state.profile.careerGoal === career.title;
            return (
              <article
                key={career.id}
                className={`surface-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 ${
                  isGoal ? 'border-[var(--border-gold)]' : 'hover:border-[var(--border-gold)]'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-[#F5B82E]/12 border border-[var(--border-gold)] flex items-center justify-center shrink-0">
                        <CareerIcon icon={career.icon} className="w-5 h-5 text-[var(--gold-accent)]" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)] truncate">
                          {career.title}
                        </h3>
                        <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 flex-wrap">
                          <span>{career.industry}</span>
                          <span aria-hidden="true">·</span>
                          <span>{career.demand}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-mono text-sm font-bold text-[var(--gold-accent)] tabular-nums">
                        {career.computedMatch}% Match
                      </div>
                      {isGoal && (
                        <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                          Active Goal
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {career.summary}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs">
                    <div className="p-3 rounded-xl bg-[var(--bg-elevated)]">
                      <div className="text-[11px] font-semibold text-[var(--gold-accent)]">
                        Common Job Roles
                      </div>
                      <div className="text-[var(--text-secondary)] mt-1">
                        {career.jobRoles.slice(0, 3).join(' · ')}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[var(--bg-elevated)]">
                      <div className="text-[11px] font-semibold text-[var(--gold-accent)]">
                        Emerging Technologies
                      </div>
                      <div className="text-[var(--text-secondary)] mt-1">
                        {career.emergingTech.slice(0, 2).join(' · ')}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
                  <span className="text-xs text-[var(--text-muted)] truncate">
                    Skills: <span className="text-[var(--text-primary)]">{career.keySkills.slice(0, 3).join(', ')}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedCareer(career)}
                    className="glass-option btn-tap px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[var(--gold-accent)] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t(lang, 'discover.explorePath')}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Career Detail Modal */}
      {selectedCareer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="surface-card-gold rounded-2xl max-w-xl w-full max-h-[88vh] overflow-y-auto p-6 space-y-5 section-enter">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-xl bg-[#F5B82E]/15 border border-[var(--border-gold)] flex items-center justify-center shrink-0">
                  <CareerIcon icon={selectedCareer.icon} />
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                    {selectedCareer.title}
                  </h3>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">
                    {selectedCareer.industry} · Benchmark: {selectedCareer.avgSalary}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCareer(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {selectedCareer.summary}
            </p>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)]">
                <div className="font-semibold text-[var(--gold-accent)] flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Target Job Roles</span>
                </div>
                <p className="text-[var(--text-primary)] mt-1">
                  {selectedCareer.jobRoles.join(' · ')}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)]">
                <div className="font-semibold text-[var(--gold-accent)] flex items-center gap-1.5">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Required Qualifications</span>
                </div>
                <p className="text-[var(--text-primary)] mt-1">
                  {selectedCareer.qualifications.join(' · ')}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)]">
                <div className="font-semibold text-[var(--gold-accent)]">
                  Required Technical Skills
                </div>
                <p className="text-[var(--text-primary)] mt-1">
                  {selectedCareer.keySkills.join(' · ')}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)]">
                <div className="font-semibold text-[var(--gold-accent)]">
                  Emerging Technologies to Watch
                </div>
                <p className="text-[var(--text-primary)] mt-1">
                  {selectedCareer.emergingTech.join(' · ')}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedCareer(null)}
                className="glass-option px-4 py-2.5 rounded-xl text-xs font-medium text-[var(--text-secondary)] cursor-pointer"
              >
                {t(lang, 'common.close')}
              </button>
              <button
                type="button"
                onClick={() => {
                  onSetCareerGoal(selectedCareer.title);
                  setSelectedCareer(null);
                  onNavigate('roadmap');
                }}
                className="gold-button px-5 py-2.5 rounded-xl text-xs cursor-pointer"
              >
                Set Goal & Open Roadmap
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
