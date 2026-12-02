import React, { useRef, useState } from 'react';
import {
  ShieldCheck,
  Pencil,
  GraduationCap,
  Target,
  BarChart3,
  Upload,
  FolderGit2,
  Download,
  User,
  Award,
  Plus,
  X,
  Camera,
  SlidersHorizontal,
} from 'lucide-react';
import { CareerOSState, PrivacySettings, SectionId, StudentProfile } from '../../types/career';
import { ProgressRing } from '../ui/ProgressRing';
import { t } from '../../utils/i18n';

interface ProfileSectionProps {
  state: CareerOSState;
  metrics: {
    roadmapPct: number;
    learningPct: number;
    projectsPct: number;
  };
  onUpdateProfile: (patch: Partial<StudentProfile>) => void;
  onUpdatePrivacy: (patch: Partial<PrivacySettings>) => void;
  onUpdateSkillLevel: (skillId: string, level: number) => void;
  onAddSkill: (name: string, category: string) => void;
  onOpenCareerSurvey: () => void;
  onExportData: () => void;
  onNavigate: (section: SectionId) => void;
}

type ProfileTab = 'Overview' | 'Skills' | 'Projects & Certs' | 'Privacy';

export const ProfileSection: React.FC<ProfileSectionProps> = ({
  state,
  metrics,
  onUpdateProfile,
  onUpdatePrivacy,
  onUpdateSkillLevel,
  onAddSkill,
  onOpenCareerSurvey,
  onExportData,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('Overview');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillCat, setNewSkillCat] = useState('Electronics & Engineering');
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const resumeInputRef = useRef<HTMLInputElement>(null);
  const lang = state.language;

  const hasUserProgress =
    metrics.roadmapPct > 0 ||
    metrics.learningPct > 0 ||
    metrics.projectsPct > 0 ||
    state.projects.length > 0 ||
    state.skills.length > 0;

  const profileTabLabels: Record<ProfileTab, string> = {
    Overview: t(lang, 'profile.overview'),
    Skills: t(lang, 'profile.skills'),
    'Projects & Certs': t(lang, 'profile.projectsCerts'),
    Privacy: t(lang, 'profile.privacy'),
  };

  const [draftAlias, setDraftAlias] = useState(state.profile.alias);
  const [draftEmail, setDraftEmail] = useState(state.profile.contactEmail);
  const [draftPhone, setDraftPhone] = useState(state.profile.contactPhone);
  const [draftLevel, setDraftLevel] = useState(state.profile.level);
  const [draftQualification, setDraftQualification] = useState(state.profile.currentQualification);
  const [draftYear, setDraftYear] = useState(state.profile.yearSemester);
  const [draftBranch, setDraftBranch] = useState(state.profile.branch);
  const [draftGoal, setDraftGoal] = useState(state.profile.careerGoal);

  const openEditor = () => {
    setDraftAlias(state.profile.alias);
    setDraftEmail(state.profile.contactEmail);
    setDraftPhone(state.profile.contactPhone);
    setDraftLevel(state.profile.level);
    setDraftQualification(state.profile.currentQualification);
    setDraftYear(state.profile.yearSemester);
    setDraftBranch(state.profile.branch);
    setDraftGoal(state.profile.careerGoal);
    setEditModalOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      alias: draftAlias.trim() || 'Anonymous Student',
      contactEmail: draftEmail.trim(),
      contactPhone: draftPhone.trim(),
      level: draftLevel.trim() || 'B.Tech (Engineering)',
      currentQualification: draftQualification.trim() || 'Undergraduate',
      yearSemester: draftYear.trim() || '3rd Year',
      branch: draftBranch.trim() || 'Electrical & Electronics (EEE)',
      careerGoal: draftGoal.trim() || 'Power Systems Engineer',
    });
    setEditModalOpen(false);
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateProfile({ avatarDataUrl: reader.result });
        onUpdatePrivacy({ anonymousMode: false });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResumeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onUpdateProfile({ resumeName: file.name });
  };

  const handleAddSkillSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    onAddSkill(newSkillName.trim(), newSkillCat);
    setNewSkillName('');
  };

  return (
    <div className="space-y-6 section-enter">
      {/* Header Card */}
      <section className="gold-wave-bg border border-[var(--border-gold)] rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div className="flex items-center gap-5">
          <div className="relative shrink-0">
            <div className="w-20 h-20 rounded-full overflow-hidden bg-[var(--bg-surface)] border-2 border-[#F5B82E] flex items-center justify-center">
              {state.profile.avatarDataUrl && !state.privacy.anonymousMode ? (
                <img
                  src={state.profile.avatarDataUrl}
                  alt="Profile photo"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-9 h-9 text-[var(--gold-accent)]" />
              )}
            </div>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              aria-label="Upload profile picture"
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full gold-button flex items-center justify-center cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          <div>
            <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              {state.privacy.anonymousMode ? 'Anonymous Student' : state.profile.alias}
            </h1>
            <div className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--gold-accent)]">
              <ShieldCheck className="w-4 h-4" />
              <span>
                {state.privacy.anonymousMode
                  ? 'Anonymous Mode Enabled · Real Name Hidden'
                  : 'Private Profile · Personal Info Protected'}
              </span>
            </div>
            <div className="text-xs text-[var(--text-muted)] mt-1">
              {state.profile.branch || state.profile.currentQualification
                ? [state.profile.branch, state.profile.currentQualification].filter(Boolean).join(' · ')
                : 'Profile not filled in yet'}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openEditor}
            className="gold-button inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs whitespace-nowrap cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{t(lang, 'profile.editProfile')}</span>
          </button>
          <button
            type="button"
            onClick={onOpenCareerSurvey}
            className="glass-option btn-tap inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-[var(--gold-accent)] whitespace-nowrap cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{t(lang, 'profile.editSurvey')}</span>
          </button>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-2xl glass-chrome overflow-x-auto">
        {(['Overview', 'Skills', 'Projects & Certs', 'Privacy'] as ProfileTab[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`flex-1 min-w-[100px] py-2.5 px-4 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeTab === tab
                ? 'gold-button'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {profileTabLabels[tab]}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeTab === 'Overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 space-y-6">
            <section className="surface-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[var(--gold-accent)]" />
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  {t(lang, 'profile.educationContact')}
                </h2>
              </div>

              <dl className="divide-y divide-[var(--border-hairline)] text-sm">
                {[
                  { k: 'Username / Handle', v: state.profile.alias },
                  { k: 'Education', v: state.profile.level || 'Not set yet' },
                  { k: 'Current Qualification', v: state.profile.currentQualification || 'Not set yet' },
                  { k: 'Branch / Department', v: state.profile.branch || 'Not set yet' },
                  {
                    k: 'Private Contact Email',
                    v: state.privacy.hideContactInfo
                      ? 'Hidden by privacy setting'
                      : state.profile.contactEmail || 'Not added',
                  },
                  {
                    k: 'Private Contact Phone',
                    v: state.privacy.hideContactInfo
                      ? 'Hidden by privacy setting'
                      : state.profile.contactPhone || 'Not added',
                  },
                ].map((row) => (
                  <div key={row.k} className="py-2.5 flex items-center justify-between gap-4">
                    <dt className="text-xs text-[var(--text-muted)]">{row.k}</dt>
                    <dd className="text-xs sm:text-sm text-[var(--text-primary)] font-medium text-right">
                      {row.v}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="surface-card rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-[var(--gold-accent)]" />
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  {t(lang, 'profile.careerGoals')}
                </h2>
              </div>
              <div className="text-sm font-semibold text-[var(--gold-accent)]">
                {state.profile.careerGoal || 'No career goal selected yet'}
              </div>
              {state.surveyAnswers.careerGoals && (
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {state.surveyAnswers.careerGoals}
                </p>
              )}
              <div className="pt-2 border-t border-[var(--border-hairline)] text-xs text-[var(--text-muted)]">
                Interests:{' '}
                <span className="text-[var(--text-primary)]">
                  {state.profile.interests.length > 0
                    ? state.profile.interests.join(' · ')
                    : 'None selected yet'}
                </span>
              </div>
            </section>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <section className="surface-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[var(--gold-accent)]" />
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  {t(lang, 'profile.progressTitle')}
                </h2>
              </div>
              {hasUserProgress ? (
                <div className="flex items-center justify-around gap-3 py-2">
                  <ProgressRing value={metrics.roadmapPct} size={80} strokeWidth={6} label={t(lang, 'nav.roadmap')} />
                  <ProgressRing value={metrics.learningPct} size={80} strokeWidth={6} label={t(lang, 'nav.learn')} />
                  <ProgressRing value={metrics.projectsPct} size={80} strokeWidth={6} label={t(lang, 'nav.projects')} />
                </div>
              ) : (
                <div className="py-3 space-y-3">
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {t(lang, 'home.freshWorkspaceDesc')}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('discover')}
                    className="glass-option btn-tap px-3.5 py-2 rounded-xl text-xs font-semibold text-[var(--gold-accent)] cursor-pointer"
                  >
                    {t(lang, 'home.startExploring')}
                  </button>
                </div>
              )}
            </section>

            <section className="surface-card rounded-2xl p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                {t(lang, 'profile.quickActions')}
              </h2>
              <input
                ref={resumeInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleResumeUpload}
                className="hidden"
              />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => resumeInputRef.current?.click()}
                  className="glass-option btn-tap p-4 rounded-xl flex flex-col items-center gap-2 text-center cursor-pointer"
                >
                  <Upload className="w-5 h-5 text-[var(--gold-accent)]" />
                  <span className="text-xs font-medium text-[var(--text-primary)]">
                    {state.profile.resumeName ? 'Update Resume' : 'Upload Resume'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('identity')}
                  className="glass-option btn-tap p-4 rounded-xl flex flex-col items-center gap-2 text-center cursor-pointer"
                >
                  <FolderGit2 className="w-5 h-5 text-[var(--gold-accent)]" />
                  <span className="text-xs font-medium text-[var(--text-primary)]">
                    {t(lang, 'identity.resumeTab')}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onExportData}
                  className="glass-option btn-tap p-4 rounded-xl flex flex-col items-center gap-2 text-center cursor-pointer"
                >
                  <Download className="w-5 h-5 text-[var(--gold-accent)]" />
                  <span className="text-xs font-medium text-[var(--text-primary)]">
                    {t(lang, 'settings.exportBackup')}
                  </span>
                </button>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* SKILLS TAB */}
      {activeTab === 'Skills' && (
        <section className="surface-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Technical & Core Skills
            </h2>

            <form onSubmit={handleAddSkillSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                placeholder="Add a skill..."
                className="h-9 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
              />
              <select
                value={newSkillCat}
                onChange={(e) => setNewSkillCat(e.target.value)}
                className="h-9 px-2.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)]"
              >
                <option>Electronics & Engineering</option>
                <option>Programming</option>
                <option>Technical Skills</option>
                <option>Communication</option>
              </select>
              <button
                type="submit"
                className="gold-button h-9 px-3.5 rounded-xl text-xs inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </form>
          </div>

          {state.skills.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] py-4">
              No skills added yet. Add your first skill above to track your progress.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {state.skills.map((skill) => (
                <div
                  key={skill.id}
                  className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-[var(--text-primary)]">
                        {skill.name}
                      </div>
                      <div className="text-xs text-[var(--text-muted)]">{skill.category}</div>
                    </div>
                    <span className="font-mono text-sm font-bold text-[var(--gold-accent)] tabular-nums">
                      {skill.level}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    step={5}
                    value={skill.level}
                    onChange={(e) => onUpdateSkillLevel(skill.id, Number(e.target.value))}
                    aria-label={`${skill.name} level`}
                    className="w-full accent-[#F5B82E] cursor-pointer"
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* PROJECTS & CERTS TAB */}
      {activeTab === 'Projects & Certs' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="surface-card rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Projects ({state.projects.length})
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="text-xs font-semibold text-[var(--gold-accent)] hover:underline cursor-pointer"
              >
                Manage All
              </button>
            </div>
            {state.projects.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-3">
                No projects added yet. Add your own builds in Build & Showcase.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)]">
                {state.projects.map((p) => (
                  <div key={p.id} className="py-3">
                    <div className="text-sm font-semibold text-[var(--text-primary)]">{p.title}</div>
                    <div className="text-xs text-[var(--text-muted)] mt-0.5">
                      {p.category} · {p.status} · {p.techStack.join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="surface-card rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Certificates ({state.certificates.length})
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="text-xs font-semibold text-[var(--gold-accent)] hover:underline cursor-pointer"
              >
                Add Certificate
              </button>
            </div>
            {state.certificates.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] py-3">
                No certificates recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)]">
                {state.certificates.map((c) => (
                  <div key={c.id} className="py-3 flex items-start gap-2.5">
                    <Award className="w-4 h-4 text-[var(--gold-accent)] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-[var(--text-primary)]">{c.title}</div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {c.issuer} · {c.date}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* PRIVACY TAB */}
      {activeTab === 'Privacy' && (
        <section className="surface-card rounded-2xl p-6 space-y-4 max-w-2xl">
          <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
            Anonymous Identity & Privacy Controls
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            CareerOS never forces you to display your real name or contact details publicly.
          </p>

          {(
            [
              {
                key: 'anonymousMode' as const,
                title: 'Use Anonymous Profile',
                desc: 'Replace your photo and handle with an anonymous student avatar.',
              },
              {
                key: 'hideContactInfo' as const,
                title: 'Mask Contact Information',
                desc: 'Keep email and contact number hidden on your profile overview.',
              },
              {
                key: 'hideRealName' as const,
                title: 'Alias-Only Mode',
                desc: 'Ensure only your chosen username or alias appears in activity posts.',
              },
            ] as const
          ).map((item) => (
            <label
              key={item.key}
              className="flex items-center justify-between gap-4 py-2 cursor-pointer"
            >
              <div>
                <div className="text-sm font-medium text-[var(--text-primary)]">{item.title}</div>
                <div className="text-xs text-[var(--text-muted)]">{item.desc}</div>
              </div>
              <input
                type="checkbox"
                checked={state.privacy[item.key]}
                onChange={(e) => onUpdatePrivacy({ [item.key]: e.target.checked })}
                className="w-4 h-4 accent-[#F5B82E] cursor-pointer"
              />
            </label>
          ))}
        </section>
      )}

      {/* Edit Profile Modal */}
      {editModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="surface-card-gold rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 section-enter">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Edit Profile
              </h3>
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[var(--text-muted)] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Username / Alias
                  </label>
                  <input
                    type="text"
                    value={draftAlias}
                    onChange={(e) => setDraftAlias(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Career Goal
                  </label>
                  <input
                    type="text"
                    value={draftGoal}
                    onChange={(e) => setDraftGoal(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Education
                  </label>
                  <input
                    type="text"
                    value={draftLevel}
                    onChange={(e) => setDraftLevel(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Current Qualification
                  </label>
                  <input
                    type="text"
                    value={draftQualification}
                    onChange={(e) => setDraftQualification(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Branch / Department
                  </label>
                  <input
                    type="text"
                    value={draftBranch}
                    onChange={(e) => setDraftBranch(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Year / Semester
                  </label>
                  <input
                    type="text"
                    value={draftYear}
                    onChange={(e) => setDraftYear(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Private Email
                  </label>
                  <input
                    type="email"
                    value={draftEmail}
                    onChange={(e) => setDraftEmail(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1">
                    Private Contact Phone
                  </label>
                  <input
                    type="tel"
                    value={draftPhone}
                    onChange={(e) => setDraftPhone(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button type="submit" className="gold-button px-5 py-2 rounded-xl text-xs cursor-pointer">
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
