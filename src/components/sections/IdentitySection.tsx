import React, { useState } from 'react';
import {
  FileText,
  UserCheck,
  FolderGit2,
  MessageSquare,
  Check,
  Copy,
  Download,
  ArrowRight,
  Mic,
} from 'lucide-react';
import { CareerOSState, IdentityData, SectionId } from '../../types/career';
import { INTERVIEW_QUESTIONS } from '../../data/initialData';
import { t } from '../../utils/i18n';

interface IdentitySectionProps {
  state: CareerOSState;
  onUpdateIdentity: (patch: Partial<IdentityData>) => void;
  onToggleLinkedInItem: (id: string) => void;
  onSetInterviewConfidence: (qId: string, level: 'confident' | 'practice') => void;
  onNavigate: (section: SectionId) => void;
  onAskAura: (prompt: string) => void;
}

type IdentityTab = 'Resume Builder' | 'Bio & Pitch' | 'Interview Prep' | 'LinkedIn & Comms';

export const IdentitySection: React.FC<IdentitySectionProps> = ({
  state,
  onUpdateIdentity,
  onToggleLinkedInItem,
  onSetInterviewConfidence,
  onNavigate,
  onAskAura,
}) => {
  const [tab, setTab] = useState<IdentityTab>('Resume Builder');
  const [copied, setCopied] = useState(false);
  const lang = state.language;

  const { identity, profile, skills, projects, certificates } = state;

  const tabLabels: Record<IdentityTab, string> = {
    'Resume Builder': t(lang, 'identity.resumeTab'),
    'Bio & Pitch': t(lang, 'identity.bioTab'),
    'Interview Prep': t(lang, 'identity.interviewTab'),
    'LinkedIn & Comms': t(lang, 'identity.linkedinTab'),
  };

  const displayName = profile.alias;
  const completedLinkedIn = identity.linkedinChecklist.filter((i) => i.done).length;

  const generatePlainTextResume = () => {
    const lines = [
      displayName.toUpperCase(),
      identity.headline,
      `${profile.level} · ${profile.branch} (${profile.yearSemester})`,
      '',
      'PROFESSIONAL SUMMARY',
      identity.resumeSummary,
      '',
      'TECHNICAL SKILLS',
      skills.map((s) => `${s.name} (${s.level}%)`).join(' | '),
      '',
      'ENGINEERING PROJECTS',
      ...projects.map((p) => `- ${p.title} (${p.status}) [${p.techStack.join(', ')}]: ${p.summary}`),
      '',
      'CERTIFICATIONS & ACHIEVEMENTS',
      ...certificates.map((c) => `- ${c.title} — ${c.issuer} (${c.date})`),
    ];
    return lines.join('\n');
  };

  const handleCopyResume = () => {
    const text = generatePlainTextResume();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => undefined);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadResume = () => {
    const blob = new Blob([generatePlainTextResume()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'careeros-resume-draft.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 section-enter">
      {/* Header Banner */}
      <section className="gold-wave-bg border border-[var(--border-gold)] rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            {t(lang, 'identity.title')}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-2xl">
            {t(lang, 'identity.subtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('projects')}
          className="glass-option btn-tap inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold text-[var(--gold-accent)] whitespace-nowrap cursor-pointer"
        >
          <FolderGit2 className="w-4 h-4" />
          <span>
            {t(lang, 'identity.viewPortfolio')} ({projects.length})
          </span>
        </button>
      </section>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-2xl glass-chrome overflow-x-auto">
        {(['Resume Builder', 'Bio & Pitch', 'Interview Prep', 'LinkedIn & Comms'] as IdentityTab[]).map(
          (item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`flex-1 min-w-[120px] py-2.5 px-3 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                tab === item
                  ? 'gold-button'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tabLabels[item]}
            </button>
          )
        )}
      </div>

      {/* RESUME BUILDER TAB */}
      {tab === 'Resume Builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-6 surface-card rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[var(--gold-accent)]" />
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Resume Content
              </h2>
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Professional Headline
              </label>
              <input
                type="text"
                value={identity.headline}
                onChange={(e) => onUpdateIdentity({ headline: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Executive Resume Summary
              </label>
              <textarea
                rows={4}
                value={identity.resumeSummary}
                onChange={(e) => onUpdateIdentity({ resumeSummary: e.target.value })}
                className="w-full p-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleCopyResume}
                className="gold-button px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied Resume Text' : 'Copy Resume Text'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadResume}
                className="btn-tap px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[var(--gold-accent)]" />
                <span>Download .txt Draft</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onAskAura(
                    `Please review and strengthen my engineering resume summary for a ${profile.careerGoal} role:\n\n"${identity.resumeSummary}"`
                  );
                  onNavigate('aura');
                }}
                className="btn-tap px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-gold)] text-xs font-semibold text-[var(--gold-accent)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Refine with AURA</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>

          {/* Live One-Page Resume Preview */}
          <section className="lg:col-span-6 surface-card-gold rounded-2xl p-6 space-y-4">
            <div className="border-b border-[var(--border-hairline)] pb-3">
              <div className="font-display text-lg font-bold text-[var(--text-primary)]">
                {displayName}
              </div>
              <div className="text-xs text-[var(--gold-accent)] font-medium mt-0.5">
                {identity.headline}
              </div>
              <div className="text-xs text-[var(--text-muted)] mt-1">
                {profile.level} · {profile.branch} · {profile.yearSemester}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-[var(--gold-accent)]">Summary</div>
              <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                {identity.resumeSummary}
              </p>
            </div>

            <div>
              <div className="text-xs font-semibold text-[var(--gold-accent)]">Core Skills</div>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                {skills.map((s) => s.name).join(' · ')}
              </p>
            </div>

            <div>
              <div className="text-xs font-semibold text-[var(--gold-accent)]">
                Highlighted Projects
              </div>
              <ul className="mt-1.5 space-y-2">
                {projects.slice(0, 3).map((p) => (
                  <li key={p.id} className="text-xs text-[var(--text-secondary)]">
                    <span className="font-semibold text-[var(--text-primary)]">{p.title}</span> —{' '}
                    {p.summary}
                  </li>
                ))}
              </ul>
            </div>

            {certificates.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-[var(--gold-accent)]">Certificates</div>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  {certificates.map((c) => `${c.title} (${c.issuer})`).join(' · ')}
                </p>
              </div>
            )}
          </section>
        </div>
      )}

      {/* BIO & PITCH TAB */}
      {tab === 'Bio & Pitch' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="surface-card rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[var(--gold-accent)]" />
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Professional Bio
              </h2>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Use this for your portfolio About section, hackathon profiles, and student introductions.
            </p>
            <textarea
              rows={5}
              value={identity.bio}
              onChange={(e) => onUpdateIdentity({ bio: e.target.value })}
              className="w-full p-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)]"
            />
          </section>

          <section className="surface-card rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2">
              <Mic className="w-4 h-4 text-[var(--gold-accent)]" />
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                60-Second Elevator Pitch
              </h2>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Practice delivering this naturally for &ldquo;Tell me about yourself&rdquo; interview openers.
            </p>
            <textarea
              rows={5}
              value={identity.elevatorPitch}
              onChange={(e) => onUpdateIdentity({ elevatorPitch: e.target.value })}
              className="w-full p-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)]"
            />
            <button
              type="button"
              onClick={() => {
                onAskAura(
                  `Give me concise feedback on my 60-second elevator pitch for a ${profile.careerGoal} interview:\n\n"${identity.elevatorPitch}"`
                );
                onNavigate('aura');
              }}
              className="gold-button px-4 py-2 rounded-xl text-xs cursor-pointer"
            >
              Get Pitch Feedback from AURA
            </button>
          </section>
        </div>
      )}

      {/* INTERVIEW PREP TAB */}
      {tab === 'Interview Prep' && (
        <section className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {INTERVIEW_QUESTIONS.map((q) => {
              const status = identity.interviewConfidence[q.id];
              return (
                <article key={q.id} className="surface-card rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span className="font-semibold text-[var(--gold-accent)]">{q.category}</span>
                    {status && (
                      <span
                        className={
                          status === 'confident'
                            ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                            : 'text-amber-600 dark:text-amber-400 font-medium'
                        }
                      >
                        {status === 'confident' ? 'Confident' : 'Needs Practice'}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
                    {q.question}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    Guide: {q.tip}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSetInterviewConfidence(q.id, 'confident')}
                      className={`btn-tap px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                        status === 'confident'
                          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-300'
                          : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] text-[var(--text-secondary)]'
                      }`}
                    >
                      Mark Confident
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetInterviewConfidence(q.id, 'practice')}
                      className={`btn-tap px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                        status === 'practice'
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-300'
                          : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] text-[var(--text-secondary)]'
                      }`}
                    >
                      Flag for Practice
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onAskAura(`Let's practice this interview question together: "${q.question}"`);
                        onNavigate('aura');
                      }}
                      className="text-xs font-semibold text-[var(--gold-accent)] hover:underline ml-auto cursor-pointer"
                    >
                      Mock with AURA
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* LINKEDIN & COMMUNICATION TAB */}
      {tab === 'LinkedIn & Comms' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 surface-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                LinkedIn Profile Improvement Checklist
              </h2>
              <span className="font-mono text-xs font-semibold text-[var(--gold-accent)] tabular-nums">
                {completedLinkedIn} / {identity.linkedinChecklist.length}
              </span>
            </div>

            <div className="divide-y divide-[var(--border-hairline)]">
              {identity.linkedinChecklist.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onToggleLinkedInItem(item.id)}
                  className="w-full py-3 flex items-center gap-3 text-left cursor-pointer group"
                >
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                      item.done
                        ? 'bg-[#F5B82E] border-[#F5B82E] text-[#0B0A08]'
                        : 'border-[var(--border-hairline)] group-hover:border-[var(--gold-accent)]'
                    }`}
                  >
                    {item.done && <Check className="w-3.5 h-3.5 stroke-[2.8]" />}
                  </span>
                  <span
                    className={`text-sm ${
                      item.done
                        ? 'text-[var(--text-muted)] line-through'
                        : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="lg:col-span-5 surface-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[var(--gold-accent)]" />
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Communication Skills Playbook
              </h2>
            </div>

            <div className="space-y-3 text-xs text-[var(--text-secondary)] leading-relaxed">
              <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)]">
                <div className="font-semibold text-[var(--text-primary)]">
                  1. Lead with measurable outcomes
                </div>
                <p className="mt-1">
                  Replace &ldquo;Worked on solar project&rdquo; with &ldquo;Modeled a 10 kW MPPT inverter achieving 96.4% tracking efficiency in Simulink.&rdquo;
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)]">
                <div className="font-semibold text-[var(--text-primary)]">
                  2. Structured outreach messages
                </div>
                <p className="mt-1">
                  Keep mentor or recruiter outreach under 75 words: specific compliment, 1-line background, clear low-friction question.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onAskAura(
                  `Help me draft a concise, polite cold outreach message to a senior ${profile.careerGoal} asking for 15 minutes of career advice.`
                );
                onNavigate('aura');
              }}
              className="gold-button w-full py-2.5 rounded-xl text-xs cursor-pointer"
            >
              Draft Outreach Message with AURA
            </button>
          </section>
        </div>
      )}
    </div>
  );
};
