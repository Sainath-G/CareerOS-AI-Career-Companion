import React, { useState } from 'react';
import {
  Target,
  Pencil,
  Layers,
  Calendar,
  Zap,
  Check,
  Lock,
  ChevronLeft,
  ChevronRight,
  Plus,
  Code2,
} from 'lucide-react';
import { CareerOSState, RoadmapLevel } from '../../types/career';
import { ProgressRing } from '../ui/ProgressRing';
import { t } from '../../utils/i18n';

interface RoadmapSectionProps {
  state: CareerOSState;
  roadmapPct: number;
  onUpdateGoal: (goal: string) => void;
  onCycleMilestone: (id: string) => void;
  onToggleWeeklyTask: (id: string) => void;
  onChangeWeek: (week: number) => void;
  onAddWeeklyTask: (week: number, title: string) => void;
  onUpdateFocusProgress: (val: number) => void;
}

export const RoadmapSection: React.FC<RoadmapSectionProps> = ({
  state,
  roadmapPct,
  onUpdateGoal,
  onCycleMilestone,
  onToggleWeeklyTask,
  onChangeWeek,
  onAddWeeklyTask,
  onUpdateFocusProgress,
}) => {
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(state.profile.careerGoal);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [levelFilter, setLevelFilter] = useState<'All' | RoadmapLevel>('All');
  const lang = state.language;

  const doneCount = state.milestones.filter((m) => m.status === 'done').length;
  const totalCount = state.milestones.length;
  const weekTasks = state.weeklyTasks.filter((t) => t.week === state.currentWeek);
  const nextMilestone =
    state.milestones.find((m) => m.status === 'in-progress') ||
    state.milestones.find((m) => m.status === 'locked');

  const filteredMilestones =
    levelFilter === 'All'
      ? state.milestones
      : state.milestones.filter((m) => m.level === levelFilter);

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (goalDraft.trim()) onUpdateGoal(goalDraft.trim());
    setEditingGoal(false);
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddWeeklyTask(state.currentWeek, newTaskTitle.trim());
    setNewTaskTitle('');
  };

  return (
    <div className="space-y-6 section-enter">
      {/* Goal Banner */}
      <section className="gold-wave-bg border border-[var(--border-gold)] rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <div className="w-12 h-12 rounded-2xl bg-[#F5B82E]/15 border border-[var(--border-gold)] flex items-center justify-center shrink-0">
            <Target className="w-6 h-6 text-[var(--gold-accent)]" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium text-[var(--text-muted)]">
              {t(lang, 'roadmap.subtitle')}
            </div>
            {editingGoal ? (
              <form onSubmit={handleSaveGoal} className="flex items-center gap-2 mt-1">
                <input
                  type="text"
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                  className="h-9 px-3 rounded-lg bg-[var(--bg-input)] border border-[var(--border-gold)] text-sm text-[var(--text-primary)] focus:outline-none w-full max-w-xs"
                  autoFocus
                />
                <button type="submit" className="gold-button h-9 px-3.5 rounded-lg text-xs cursor-pointer">
                  {t(lang, 'common.save')}
                </button>
              </form>
            ) : (
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] truncate">
                {state.profile.careerGoal || t(lang, 'roadmap.setGoal')}
              </h1>
            )}
          </div>
        </div>

        {!editingGoal && (
          <button
            type="button"
            onClick={() => {
              setGoalDraft(state.profile.careerGoal);
              setEditingGoal(true);
            }}
            className="glass-option btn-tap inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-[var(--gold-accent)] shrink-0 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{t(lang, 'roadmap.editGoal')}</span>
          </button>
        )}
      </section>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="surface-card rounded-2xl p-5 flex items-center gap-4">
          <ProgressRing value={roadmapPct} size={62} strokeWidth={5.5} />
          <div>
            <div className="text-sm font-semibold text-[var(--text-primary)]">
              {t(lang, 'roadmap.overallProgress')}
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-0.5">Live milestone score</div>
          </div>
        </div>

        <div className="surface-card rounded-2xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#F5B82E]/12 border border-[var(--border-gold)] flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-[var(--gold-accent)]" />
          </div>
          <div>
            <div className="font-mono text-lg font-bold text-[var(--text-primary)] tabular-nums">
              {doneCount} / {totalCount}
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              {t(lang, 'roadmap.milestonesCompleted')}
            </div>
          </div>
        </div>

        <div className="surface-card rounded-2xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#F5B82E]/12 border border-[var(--border-gold)] flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5 text-[var(--gold-accent)]" />
          </div>
          <div>
            <div className="font-mono text-lg font-bold text-[var(--text-primary)] tabular-nums">
              3 Stages
            </div>
            <div className="text-xs text-[var(--text-muted)]">Beginner · Inter · Adv</div>
          </div>
        </div>

        <div className="surface-card rounded-2xl p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-[#F5B82E]/12 border border-[var(--border-gold)] flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5 text-[var(--gold-accent)]" />
          </div>
          <div className="min-w-0">
            <div className="text-xs text-[var(--text-muted)]">{t(lang, 'roadmap.nextFocus')}</div>
            <div className="font-display text-sm font-bold text-[var(--text-primary)] truncate mt-0.5">
              {nextMilestone ? nextMilestone.title : 'Completed'}
            </div>
          </div>
        </div>
      </section>

      {/* Main Split: Beginner/Intermediate/Advanced Sequence + Weekly Plan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 surface-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                {t(lang, 'roadmap.sequenceTitle')}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {t(lang, 'roadmap.sequenceHint')}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevelFilter(lvl)}
                  className={`btn-tap px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer ${
                    levelFilter === lvl
                      ? 'glass-option-active'
                      : 'glass-option text-[var(--text-secondary)]'
                  }`}
                >
                  {lvl === 'All' ? t(lang, 'common.all') : lvl}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3.5">
            {filteredMilestones.map((ms, idx) => {
              const isDone = ms.status === 'done';
              const isActive = ms.status === 'in-progress';
              return (
                <div key={ms.id} className="relative flex items-start gap-3.5">
                  {idx < filteredMilestones.length - 1 && (
                    <div
                      className={`absolute left-[15px] top-9 bottom-[-14px] w-px ${
                        isDone ? 'bg-[#F5B82E]/60' : 'bg-[var(--border-hairline)]'
                      }`}
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => onCycleMilestone(ms.id)}
                    aria-label={`Toggle milestone ${ms.title}`}
                    className={`relative z-10 mt-3 w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                      isDone
                        ? 'bg-[#F5B82E] text-[#0B0A08]'
                        : isActive
                        ? 'bg-[#F5B82E]/15 border-2 border-[#F5B82E] text-[var(--gold-accent)]'
                        : 'bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[var(--text-muted)]'
                    }`}
                  >
                    {isDone ? (
                      <Check className="w-4 h-4 stroke-[2.5]" />
                    ) : isActive ? (
                      <span className="w-2.5 h-2.5 rounded-full bg-[var(--gold-accent)]" />
                    ) : (
                      <Lock className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onCycleMilestone(ms.id)}
                    className={`flex-1 rounded-2xl p-4 text-left border transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#F5B82E]/[0.08] border-[var(--border-gold)]'
                        : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] hover:border-[var(--border-gold)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-[11px] font-semibold text-[var(--gold-accent)]">
                        {ms.level} · Est. {ms.estimatedWeeks} weeks
                      </div>
                      <span
                        className={`text-xs font-medium shrink-0 ${
                          isDone
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : isActive
                            ? 'text-[var(--gold-accent)]'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {isDone ? '✓ Completed' : isActive ? 'In Progress' : 'Not Started'}
                      </span>
                    </div>

                    <div className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)] mt-1">
                      {ms.title}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                      {ms.details}
                    </p>

                    <div className="mt-3 pt-2.5 border-t border-[var(--border-hairline)] space-y-1.5 text-xs">
                      <div className="text-[var(--text-muted)]">
                        Skills to learn:{' '}
                        <span className="text-[var(--text-primary)] font-medium">
                          {ms.skillsToLearn.join(' · ')}
                        </span>
                      </div>
                      <div className="text-[var(--text-muted)] flex items-center gap-1.5">
                        <Code2 className="w-3.5 h-3.5 text-[var(--gold-accent)] shrink-0" />
                        <span>
                          Suggested project:{' '}
                          <span className="text-[var(--text-primary)] font-medium">
                            {ms.suggestedProject}
                          </span>
                        </span>
                      </div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column: Current Focus + Weekly Plan */}
        <div className="lg:col-span-5 space-y-6">
          <section className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-[var(--gold-accent)]" />
                <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                  {t(lang, 'roadmap.currentFocus')}
                </h3>
              </div>
              <span className="font-mono text-sm font-semibold text-[var(--gold-accent)] tabular-nums">
                {state.focusProgress}%
              </span>
            </div>

            <div>
              <div className="font-display text-base font-semibold text-[var(--text-primary)]">
                {state.focusTopic || 'No focus topic set yet'}
              </div>
              <div className="mt-3 h-2.5 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#D99714] via-[#F5B82E] to-[#FDE68A] transition-all duration-300"
                  style={{ width: `${state.focusProgress}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-xs text-[var(--text-muted)]">Update mastery</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUpdateFocusProgress(Math.max(0, state.focusProgress - 10))}
                    className="glass-option btn-tap px-2.5 py-1 rounded-lg text-xs text-[var(--text-secondary)] cursor-pointer"
                  >
                    -10%
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateFocusProgress(Math.min(100, state.focusProgress + 10))}
                    className="glass-option-active btn-tap px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    +10%
                  </button>
                </div>
              </div>
            </div>
          </section>

          <section className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[var(--gold-accent)]" />
                <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                  {t(lang, 'roadmap.weeklyPlan')}
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={state.currentWeek <= 1}
                  onClick={() => onChangeWeek(state.currentWeek - 1)}
                  aria-label="Previous week"
                  className="glass-option w-7 h-7 rounded-full text-[var(--gold-accent)] flex items-center justify-center disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="font-mono text-xs font-semibold text-[var(--text-primary)] tabular-nums min-w-[54px] text-center">
                  {t(lang, 'roadmap.week')} {state.currentWeek}
                </span>
                <button
                  type="button"
                  disabled={state.currentWeek >= 12}
                  onClick={() => onChangeWeek(state.currentWeek + 1)}
                  aria-label="Next week"
                  className="w-7 h-7 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-gold)] text-[var(--gold-accent)] flex items-center justify-center disabled:opacity-35 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="divide-y divide-[var(--border-hairline)]">
              {weekTasks.map((task) => (
                <div key={task.id} className="py-3 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleWeeklyTask(task.id)}
                    aria-pressed={task.completed}
                    className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors shrink-0 cursor-pointer ${
                      task.completed
                        ? 'bg-[#F5B82E] border-[#F5B82E] text-[#0B0A08]'
                        : 'border-[var(--border-hairline)] hover:border-[var(--gold-accent)]'
                    }`}
                  >
                    {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.8]" />}
                  </button>
                  <span
                    className={`text-sm ${
                      task.completed
                        ? 'text-[var(--text-muted)] line-through'
                        : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {task.title}
                  </span>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddTask} className="flex items-center gap-2 pt-2">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder={`Add task to Week ${state.currentWeek}...`}
                className="flex-1 h-9 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-xs text-[var(--text-primary)]"
              />
              <button
                type="submit"
                aria-label="Add weekly task"
                className="gold-button w-9 h-9 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
};
