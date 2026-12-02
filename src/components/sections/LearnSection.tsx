import React, { useState } from 'react';
import {
  Flame,
  Play,
  Clock,
  Cpu,
  Code2,
  Settings,
  Leaf,
  Check,
  X,
  Zap,
  BatteryCharging,
  TrendingUp,
  ArrowUpRight,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import { CareerOSState, Course, LearnCategory } from '../../types/career';
import { SKILL_UPDATES_DATA } from '../../data/initialData';
import { ProgressRing } from '../ui/ProgressRing';
import { toSafeHttpUrl } from '../../utils/url';
import { t } from '../../utils/i18n';

interface LearnSectionProps {
  state: CareerOSState;
  learningPct: number;
  onToggleModule: (courseId: string, moduleId: string) => void;
  onToggleSkillStatus: (skillId: string) => void;
}

const LEARN_CATEGORIES: ('All' | LearnCategory)[] = [
  'All',
  'Technical Skills',
  'Programming',
  'Electronics & Engineering',
  'Communication',
  'Aptitude',
  'Interview Prep',
  'Professional Development',
];

const CourseVisualHeader: React.FC<{ course: Course }> = ({ course }) => {
  const themeStyles: Record<Course['theme'], { bg: string; icon: React.ReactNode }> = {
    circuit: {
      bg: 'from-[#0D1E3A] via-[#0B1222] to-[#17130C]',
      icon: <Cpu className="w-8 h-8 text-[#60A5FA]" />,
    },
    wind: {
      bg: 'from-[#2D2134] via-[#1C161D] to-[#261B0D]',
      icon: <Leaf className="w-8 h-8 text-[#F5B82E]" />,
    },
    python: {
      bg: 'from-[#101C2B] via-[#12161E] to-[#1F1A0F]',
      icon: <Code2 className="w-8 h-8 text-[#FACC15]" />,
    },
    matlab: {
      bg: 'from-[#2A1912] via-[#171314] to-[#121621]',
      icon: <Settings className="w-8 h-8 text-[#FB923C]" />,
    },
    ev: {
      bg: 'from-[#11261E] via-[#111717] to-[#211A0E]',
      icon: <BatteryCharging className="w-8 h-8 text-[#34D399]" />,
    },
    embedded: {
      bg: 'from-[#1F192E] via-[#14131B] to-[#221A0E]',
      icon: <Zap className="w-8 h-8 text-[#F5B82E]" />,
    },
  };

  const t = themeStyles[course.theme];

  return (
    <div
      className={`relative h-32 rounded-xl bg-gradient-to-br ${t.bg} border border-white/10 overflow-hidden flex items-center justify-center`}
    >
      <div className="relative z-10 w-14 h-14 rounded-2xl bg-black/45 border border-white/15 backdrop-blur-sm flex items-center justify-center">
        {t.icon}
      </div>
      <div className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-black/70 text-[11px] font-mono text-[#E7E5E4] flex items-center gap-1 tabular-nums">
        <Clock className="w-3 h-3 text-[#F5B82E]" />
        <span>{course.duration}</span>
      </div>
    </div>
  );
};

export const LearnSection: React.FC<LearnSectionProps> = ({
  state,
  learningPct,
  onToggleModule,
  onToggleSkillStatus,
}) => {
  const [activeTab, setActiveTab] = useState<'courses' | 'skill-updates'>('courses');
  const [selectedCategory, setSelectedCategory] = useState<'All' | LearnCategory>('All');
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [skillFilter, setSkillFilter] = useState<string>('All');
  const lang = state.language;

  const filteredCourses =
    selectedCategory === 'All'
      ? state.courses
      : state.courses.filter((c) => c.category === selectedCategory);

  const activeCourse = state.courses.find((c) => c.id === activeCourseId) || null;
  const totalModules = state.courses.reduce((sum, c) => sum + c.modules.length, 0);
  const completedModules = state.courses.reduce(
    (sum, c) => sum + c.modules.filter((m) => m.completed).length,
    0
  );

  const userSkillNames = state.skills.map((s) => s.name.toLowerCase());
  const trackedUpdates = SKILL_UPDATES_DATA.filter((item) => {
    if (skillFilter !== 'All') {
      return item.skillName.toLowerCase() === skillFilter.toLowerCase();
    }
    return userSkillNames.some((n) => n.includes(item.skillName.toLowerCase()) || item.skillName.toLowerCase().includes(n)) || true;
  });

  const completedSkills = state.skills.filter((s) => s.status === 'completed');
  const pendingSkills = state.skills.filter((s) => s.status === 'pending');

  return (
    <div className="space-y-6 section-enter">
      {/* Progress & Streak Header */}
      <section className="surface-card-gold rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5 w-full md:flex-1">
          <ProgressRing value={learningPct} size={74} strokeWidth={6} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between text-sm font-semibold text-[var(--text-primary)]">
              <span>{t(lang, 'learn.title')}</span>
              <span className="font-mono text-xs text-[var(--gold-accent)] tabular-nums">
                {completedModules} / {totalModules} modules
              </span>
            </div>
            <div className="mt-2.5 h-2.5 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#D99714] via-[#F5B82E] to-[#FDE68A] transition-all duration-300"
                style={{ width: `${learningPct}%` }}
              />
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-2">
              {completedSkills.length} skills completed · {pendingSkills.length} in progress
            </div>
          </div>
        </div>

        <div className="flex items-center gap-5 w-full md:w-auto justify-between md:justify-end pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-[var(--border-hairline)] md:pl-6">
          <div className="flex items-center gap-2.5">
            <Flame className="w-6 h-6 text-[var(--gold-accent)]" />
            <div>
              <div className="font-mono text-lg font-bold text-[var(--text-primary)] tabular-nums leading-none">
                {state.profile.streakDays}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-1">
                {t(lang, 'learn.dayStreak')}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Top Switcher: Courses vs SKILL UPDATES */}
      <div className="flex items-center gap-1.5 p-1 rounded-2xl glass-chrome max-w-md">
        <button
          type="button"
          onClick={() => setActiveTab('courses')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            activeTab === 'courses'
              ? 'gold-button'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          {t(lang, 'learn.coursesTab')}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('skill-updates')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold transition-all inline-flex items-center justify-center gap-1.5 cursor-pointer ${
            activeTab === 'skill-updates'
              ? 'gold-button'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>{t(lang, 'learn.skillUpdatesTab')}</span>
        </button>
      </div>

      {/* COURSES TAB */}
      {activeTab === 'courses' && (
        <section className="space-y-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {LEARN_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`btn-tap px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'glass-option-active'
                    : 'glass-option text-[var(--text-secondary)]'
                }`}
              >
                {cat === 'All' ? t(lang, 'common.all') : cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredCourses.map((course) => {
              const done = course.modules.filter((m) => m.completed).length;
              const total = course.modules.length;
              const pct = Math.round((done / total) * 100);

              return (
                <article
                  key={course.id}
                  className="surface-card hover:border-[var(--border-gold)] rounded-2xl p-4 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <CourseVisualHeader course={course} />
                    <div>
                      <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                        {course.title}
                      </h3>
                      <div className="text-xs text-[var(--text-muted)] mt-1">
                        {course.category} · {course.level} · {done}/{total} modules
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed">
                        {course.description}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="h-1.5 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#F5B82E] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">
                        {pct}% done
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveCourseId(course.id)}
                        className="gold-button inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs whitespace-nowrap cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>
                          {pct === 0
                            ? t(lang, 'learn.start')
                            : pct === 100
                            ? t(lang, 'learn.review')
                            : t(lang, 'learn.continue')}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* SKILL UPDATES TAB */}
      {activeTab === 'skill-updates' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Completed vs Pending Skills Tracker */}
          <section className="lg:col-span-4 surface-card rounded-2xl p-5 space-y-4">
            <div>
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                {t(lang, 'learn.trackedSkills')}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Toggle skills between completed and pending to guide recommendations
              </p>
            </div>

            <div className="space-y-2">
              {state.skills.map((skill) => {
                const isCompleted = skill.status === 'completed';
                return (
                  <div
                    key={skill.id}
                    className="p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleSkillStatus(skill.id)}
                      className="flex items-center gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-[var(--gold-accent)] shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                          {skill.name}
                        </div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {isCompleted ? 'Completed' : 'Pending · Learning'}
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSkillFilter((prev) => (prev === skill.name ? 'All' : skill.name))
                      }
                      className={`text-[11px] font-mono font-semibold px-2 py-1 rounded-lg cursor-pointer ${
                        skillFilter === skill.name
                          ? 'gold-button'
                          : 'text-[var(--gold-accent)] hover:bg-[#F5B82E]/10'
                      }`}
                    >
                      {skill.level}%
                    </button>
                  </div>
                );
              })}
            </div>

            {state.profile.skillsToImprove.length > 0 && (
              <div className="pt-3 border-t border-[var(--border-hairline)]">
                <div className="text-xs font-semibold text-[var(--gold-accent)]">
                  Focus Skills to Improve
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  {state.profile.skillsToImprove.join(' · ')}
                </p>
              </div>
            )}
          </section>

          {/* Right: Live Skill Developments, Emerging Tech & Resources */}
          <section className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                {t(lang, 'learn.newDevelopments')}
              </h2>
              {skillFilter !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSkillFilter('All')}
                  className="text-xs font-semibold text-[var(--gold-accent)] hover:underline cursor-pointer"
                >
                  Show All Skills
                </button>
              )}
            </div>

            <div className="space-y-4">
              {trackedUpdates.map((upd) => {
                const safeUrl = toSafeHttpUrl(upd.resourceUrl);
                return (
                  <article key={upd.id} className="surface-card rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
                      <span className="font-semibold text-[var(--gold-accent)]">
                        {upd.skillName}
                      </span>
                      <span>{upd.updatedLabel}</span>
                    </div>

                    <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                      {upd.headline}
                    </h3>
                    <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                      {upd.summary}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 text-xs">
                      <div className="p-3 rounded-xl bg-[var(--bg-elevated)]">
                        <div className="font-semibold text-[var(--gold-accent)]">
                          Emerging Technology
                        </div>
                        <div className="text-[var(--text-primary)] mt-1">{upd.emergingTech}</div>
                      </div>
                      <div className="p-3 rounded-xl bg-[var(--bg-elevated)]">
                        <div className="font-semibold text-[var(--gold-accent)]">
                          Recommended Next Step
                        </div>
                        <div className="text-[var(--text-primary)] mt-1">{upd.nextStep}</div>
                      </div>
                    </div>

                    {safeUrl && (
                      <div className="pt-2 flex items-center justify-between border-t border-[var(--border-hairline)]">
                        <span className="text-xs text-[var(--text-muted)]">
                          Resource: {upd.recommendedResource}
                        </span>
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--gold-accent)] hover:underline whitespace-nowrap"
                        >
                          <span>Open Resource</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Course Module Modal */}
      {activeCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="surface-card-gold rounded-2xl max-w-lg w-full p-6 space-y-5 max-h-[88vh] overflow-y-auto section-enter">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                  {activeCourse.title}
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  {activeCourse.category} · {activeCourse.level} · {activeCourse.duration} · Boosts{' '}
                  <span className="text-[var(--gold-accent)]">{activeCourse.skillBoost}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveCourseId(null)}
                aria-label="Close course"
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {activeCourse.description}
            </p>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[var(--gold-accent)]">
                Course Modules (Click to mark complete)
              </div>
              {activeCourse.modules.map((mod, idx) => (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => onToggleModule(activeCourse.id, mod.id)}
                  className={`w-full p-3.5 rounded-xl border flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    mod.completed
                      ? 'bg-[#F5B82E]/12 border-[var(--border-gold)]'
                      : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 text-xs font-mono ${
                        mod.completed
                          ? 'bg-[#F5B82E] text-[#0B0A08]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
                      }`}
                    >
                      {mod.completed ? <Check className="w-3.5 h-3.5 stroke-[2.8]" /> : idx + 1}
                    </span>
                    <span className="text-sm font-medium truncate text-[var(--text-primary)]">
                      {mod.title}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums shrink-0">
                    {mod.duration}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setActiveCourseId(null)}
                className="gold-button px-5 py-2.5 rounded-xl text-xs cursor-pointer"
              >
                Save Progress
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
