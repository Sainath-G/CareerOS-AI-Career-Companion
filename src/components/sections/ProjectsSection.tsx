import React, { useState } from 'react';
import {
  Plus,
  Check,
  Code2,
  FolderGit2,
  X,
  Trash2,
  Layers,
  CheckCircle2,
  Clock,
  Award,
  ArrowUpRight,
} from 'lucide-react';
import { CareerOSState, CertificateItem, ProjectItem } from '../../types/career';
import { ProgressRing } from '../ui/ProgressRing';
import { toSafeHttpUrl } from '../../utils/url';
import { t } from '../../utils/i18n';

interface ProjectsSectionProps {
  state: CareerOSState;
  projectsPct: number;
  onToggleProjectTask: (projectId: string, taskId: string) => void;
  onCycleProjectStatus: (projectId: string) => void;
  onAddProject: (project: Omit<ProjectItem, 'id'>) => void;
  onDeleteProject: (projectId: string) => void;
  onAddCertificate: (cert: Omit<CertificateItem, 'id'>) => void;
  onDeleteCertificate: (certId: string) => void;
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  state,
  projectsPct,
  onToggleProjectTask,
  onCycleProjectStatus,
  onAddProject,
  onDeleteProject,
  onAddCertificate,
  onDeleteCertificate,
}) => {
  const [viewTab, setViewTab] = useState<'projects' | 'certificates'>('projects');
  const [filter, setFilter] = useState<'All' | 'In Progress' | 'Completed' | 'Planned'>('All');
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [certModalOpen, setCertModalOpen] = useState(false);
  const lang = state.language;

  // Project form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Power Systems');
  const [summary, setSummary] = useState('');
  const [techInput, setTechInput] = useState('MATLAB, Python');
  const [repoUrl, setRepoUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');

  // Certificate form
  const [certTitle, setCertTitle] = useState('');
  const [certIssuer, setCertIssuer] = useState('');
  const [certDate, setCertDate] = useState('2026');
  const [certUrl, setCertUrl] = useState('');
  const [certNote, setCertNote] = useState('');

  const completedCount = state.projects.filter((p) => p.status === 'Completed').length;
  const activeCount = state.projects.filter((p) => p.status === 'In Progress').length;
  const filtered =
    filter === 'All' ? state.projects : state.projects.filter((p) => p.status === filter);

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const stack = techInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onAddProject({
      title: title.trim(),
      category,
      status: 'Planned',
      summary:
        summary.trim() ||
        'Hands-on engineering portfolio build focused on practical simulation and measurable results.',
      techStack: stack.length > 0 ? stack : ['Engineering'],
      repoUrl: toSafeHttpUrl(repoUrl) || undefined,
      demoUrl: toSafeHttpUrl(demoUrl) || undefined,
      tasks: [
        { id: `t-${Date.now()}-1`, label: 'Define technical specifications & schematic', done: false },
        { id: `t-${Date.now()}-2`, label: 'Implement prototype & simulation model', done: false },
        { id: `t-${Date.now()}-3`, label: 'Document test metrics & portfolio summary', done: false },
      ],
    });
    setTitle('');
    setSummary('');
    setTechInput('MATLAB, Python');
    setRepoUrl('');
    setDemoUrl('');
    setProjectModalOpen(false);
  };

  const handleCreateCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certTitle.trim() || !certIssuer.trim()) return;
    onAddCertificate({
      title: certTitle.trim(),
      issuer: certIssuer.trim(),
      date: certDate.trim() || '2026',
      credentialUrl: toSafeHttpUrl(certUrl) || undefined,
      achievementNote: certNote.trim() || undefined,
    });
    setCertTitle('');
    setCertIssuer('');
    setCertUrl('');
    setCertNote('');
    setCertModalOpen(false);
  };

  return (
    <div className="space-y-6 section-enter">
      {/* Portfolio Header */}
      <section className="gold-wave-bg border border-[var(--border-gold)] rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <ProgressRing value={projectsPct} size={76} strokeWidth={6} />
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
              {t(lang, 'projects.title')}
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
              {completedCount} completed · {activeCount} active · {state.certificates.length} certificates & achievements
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setProjectModalOpen(true)}
            className="gold-button inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t(lang, 'projects.addProject')}</span>
          </button>
          <button
            type="button"
            onClick={() => setCertModalOpen(true)}
            className="glass-option btn-tap inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold text-[var(--gold-accent)] whitespace-nowrap cursor-pointer"
          >
            <Award className="w-4 h-4" />
            <span>{t(lang, 'projects.addCertificate')}</span>
          </button>
        </div>
      </section>

      {/* Switcher: Projects vs Certificates & Achievements */}
      <div className="flex items-center gap-1.5 p-1 rounded-2xl glass-chrome max-w-md">
        <button
          type="button"
          onClick={() => setViewTab('projects')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            viewTab === 'projects'
              ? 'gold-button'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          {t(lang, 'projects.projectsTab')} ({state.projects.length})
        </button>
        <button
          type="button"
          onClick={() => setViewTab('certificates')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
            viewTab === 'certificates'
              ? 'gold-button'
              : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          {t(lang, 'projects.certificatesTab')} ({state.certificates.length})
        </button>
      </div>

      {/* PROJECTS TAB */}
      {viewTab === 'projects' && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {(['All', 'In Progress', 'Completed', 'Planned'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilter(status)}
                  className={`btn-tap px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap cursor-pointer ${
                    filter === status
                      ? 'glass-option-active'
                      : 'glass-option text-[var(--text-secondary)]'
                  }`}
                >
                  {status === 'All' ? t(lang, 'common.all') : status}
                </button>
              ))}
            </div>
            <span className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
              {filtered.length} of {state.projects.length} builds
            </span>
          </div>

          {filtered.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center space-y-2">
              <FolderGit2 className="w-8 h-8 text-[var(--gold-accent)] mx-auto" />
              <div className="font-display text-base font-bold text-[var(--text-primary)]">
                No projects in &ldquo;{filter}&rdquo;
              </div>
              <button
                type="button"
                onClick={() => setProjectModalOpen(true)}
                className="gold-button mt-2 px-4 py-2 rounded-xl text-xs cursor-pointer"
              >
                {t(lang, 'projects.addProject')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filtered.map((project) => {
                const doneTasks = project.tasks.filter((t) => t.done).length;
                const totalTasks = project.tasks.length;
                const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
                const safeRepo = toSafeHttpUrl(project.repoUrl);
                const safeDemo = toSafeHttpUrl(project.demoUrl);

                return (
                  <article
                    key={project.id}
                    className="surface-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-[#F5B82E]/12 border border-[var(--border-gold)] flex items-center justify-center shrink-0 mt-0.5">
                            <Code2 className="w-5 h-5 text-[var(--gold-accent)]" />
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)] leading-snug">
                              {project.title}
                            </h3>
                            <div className="text-xs text-[var(--text-muted)] mt-1">
                              {project.category} · {project.techStack.join(' / ')}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onDeleteProject(project.id)}
                          aria-label={`Delete ${project.title}`}
                          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-red-500 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {project.summary}
                      </p>

                      {(safeRepo || safeDemo) && (
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          {safeRepo && (
                            <a
                              href={safeRepo}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-[var(--gold-accent)] hover:underline"
                            >
                              <span>GitHub Repo</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {safeDemo && (
                            <a
                              href={safeDemo}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-[var(--gold-accent)] hover:underline"
                            >
                              <span>Live Demo</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      )}

                      <div className="space-y-2 pt-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[var(--text-muted)] font-medium">
                            Build Milestones
                          </span>
                          <span className="font-mono text-[var(--gold-accent)] tabular-nums">
                            {pct}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#F5B82E] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <div className="divide-y divide-[var(--border-hairline)] pt-1">
                          {project.tasks.map((task) => (
                            <button
                              key={task.id}
                              type="button"
                              onClick={() => onToggleProjectTask(project.id, task.id)}
                              className="w-full py-2 flex items-center gap-2.5 text-left cursor-pointer group"
                            >
                              <span
                                className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                                  task.done
                                    ? 'bg-[#F5B82E] border-[#F5B82E] text-[#0B0A08]'
                                    : 'border-[var(--border-hairline)] group-hover:border-[var(--gold-accent)]'
                                }`}
                              >
                                {task.done && <Check className="w-3 h-3 stroke-[3]" />}
                              </span>
                              <span
                                className={`text-xs sm:text-sm ${
                                  task.done
                                    ? 'text-[var(--text-muted)] line-through'
                                    : 'text-[var(--text-primary)]'
                                }`}
                              >
                                {task.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
                      <div className="inline-flex items-center gap-1.5 text-xs font-medium">
                        {project.status === 'Completed' ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            <span className="text-emerald-600 dark:text-emerald-400">Completed</span>
                          </>
                        ) : project.status === 'In Progress' ? (
                          <>
                            <Clock className="w-4 h-4 text-[var(--gold-accent)]" />
                            <span className="text-[var(--gold-accent)]">In Progress</span>
                          </>
                        ) : (
                          <>
                            <Layers className="w-4 h-4 text-[var(--text-muted)]" />
                            <span className="text-[var(--text-muted)]">Planned</span>
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onCycleProjectStatus(project.id)}
                        className="glass-option btn-tap px-3.5 py-1.5 rounded-lg text-xs font-medium text-[var(--text-primary)] cursor-pointer"
                      >
                        {t(lang, 'projects.cycleStatus')}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* CERTIFICATES & ACHIEVEMENTS TAB */}
      {viewTab === 'certificates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {state.certificates.map((cert) => {
            const safeCertUrl = toSafeHttpUrl(cert.credentialUrl);
            return (
              <article key={cert.id} className="surface-card rounded-2xl p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#F5B82E]/12 border border-[var(--border-gold)] flex items-center justify-center shrink-0">
                      <Award className="w-5 h-5 text-[var(--gold-accent)]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                        {cert.title}
                      </h3>
                      <div className="text-xs text-[var(--text-muted)] mt-0.5">
                        {cert.issuer} · {cert.date}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteCertificate(cert.id)}
                    aria-label={`Remove ${cert.title}`}
                    className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-red-500 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {cert.achievementNote && (
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {cert.achievementNote}
                  </p>
                )}

                {safeCertUrl && (
                  <a
                    href={safeCertUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--gold-accent)] hover:underline"
                  >
                    <span>View Credential</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Add Project Modal */}
      {projectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="surface-card-gold rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 section-enter">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Add Portfolio Project
              </h3>
              <button
                type="button"
                onClick={() => setProjectModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[var(--text-muted)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-3.5">
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Solar MPPT Inverter Simulation"
                  className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Domain</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                >
                  <option>Power Systems</option>
                  <option>EV Technology</option>
                  <option>Embedded & IoT</option>
                  <option>Automation</option>
                  <option>Software & AI</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">
                  Tech Stack (comma separated)
                </label>
                <input
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">
                  GitHub Link (Optional)
                </label>
                <input
                  type="url"
                  value={repoUrl}
                  onChange={(e) => setRepoUrl(e.target.value)}
                  placeholder="https://github.com/username/project"
                  className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">
                  Demo / Documentation URL (Optional)
                </label>
                <input
                  type="url"
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Engineering goal, architecture, and measured outcome..."
                  className="w-full p-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setProjectModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="gold-button px-5 py-2 rounded-xl text-xs cursor-pointer">
                  Save Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Certificate Modal */}
      {certModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="surface-card-gold rounded-2xl max-w-md w-full p-6 space-y-4 section-enter">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Add Certificate or Achievement
              </h3>
              <button
                type="button"
                onClick={() => setCertModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[var(--text-muted)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCert} className="space-y-3.5">
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">Title</label>
                <input
                  type="text"
                  required
                  value={certTitle}
                  onChange={(e) => setCertTitle(e.target.value)}
                  placeholder="e.g., Power Electronics Specialization"
                  className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">Issuer</label>
                  <input
                    type="text"
                    required
                    value={certIssuer}
                    onChange={(e) => setCertIssuer(e.target.value)}
                    placeholder="NPTEL / IEEE / Coursera"
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">Year</label>
                  <input
                    type="text"
                    value={certDate}
                    onChange={(e) => setCertDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">
                  Credential Link (Optional)
                </label>
                <input
                  type="url"
                  value={certUrl}
                  onChange={(e) => setCertUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-secondary)] mb-1">
                  Achievement Note (Optional)
                </label>
                <textarea
                  rows={2}
                  value={certNote}
                  onChange={(e) => setCertNote(e.target.value)}
                  placeholder="Key skill gained or cohort rank..."
                  className="w-full p-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCertModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="gold-button px-5 py-2 rounded-xl text-xs cursor-pointer">
                  Save Certificate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
