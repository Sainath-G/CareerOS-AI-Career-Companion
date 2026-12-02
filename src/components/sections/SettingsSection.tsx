import React, { useState } from 'react';
import {
  Sun,
  Moon,
  Shield,
  Bell,
  Compass,
  SlidersHorizontal,
  KeyRound,
  LogOut,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  GripVertical,
  Download,
  Lock,
  CheckCircle2,
  AlertCircle,
  User,
  Globe,
} from 'lucide-react';
import {
  AuthUser,
  CareerOSState,
  LanguageCode,
  NotificationPrefs,
  PrivacySettings,
  SectionId,
  ThemeMode,
} from '../../types/career';
import { ALL_SECTION_ITEMS } from '../layout/BottomNav';
import { DEFAULT_BOTTOM_NAV } from '../../data/initialData';
import { SUPPORTED_LANGUAGES, t } from '../../utils/i18n';

interface SettingsSectionProps {
  state: CareerOSState;
  authUser: AuthUser | null;
  onSetTheme: (theme: ThemeMode) => void;
  onSetLanguage: (language: LanguageCode) => void;
  onUpdatePrivacy: (patch: Partial<PrivacySettings>) => void;
  onUpdateNotificationPrefs: (patch: Partial<NotificationPrefs>) => void;
  onUpdateBottomNav: (items: SectionId[]) => void;
  onOpenCareerSurvey: () => void;
  onUpdateAccount: (payload: { username: string; email: string; contactNumber: string }) => Promise<void>;
  onChangePassword: (currentPassword: string, newPassword: string) => Promise<string>;
  onExportData: () => void;
  onResetProgress: () => void;
  onLogout: () => void;
}

const ESSENTIAL_NAV: SectionId[] = ['home', 'aura'];

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  state,
  authUser,
  onSetTheme,
  onSetLanguage,
  onUpdatePrivacy,
  onUpdateNotificationPrefs,
  onUpdateBottomNav,
  onOpenCareerSurvey,
  onUpdateAccount,
  onChangePassword,
  onExportData,
  onResetProgress,
  onLogout,
}) => {
  // Account state
  const [acctUsername, setAcctUsername] = useState(authUser?.username || state.profile.alias);
  const [acctEmail, setAcctEmail] = useState(authUser?.email || state.profile.contactEmail);
  const [acctPhone, setAcctPhone] = useState(authUser?.contactNumber || state.profile.contactPhone);
  const [acctSaved, setAcctSaved] = useState<string | null>(null);
  const [acctErr, setAcctErr] = useState<string | null>(null);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passMsg, setPassMsg] = useState<string | null>(null);
  const [passErr, setPassErr] = useState<string | null>(null);

  // Drag-and-drop state for bottom nav editor
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const pinned = state.bottomNavItems;
  const availableToAdd = ALL_SECTION_ITEMS.filter(
    (item) => !pinned.includes(item.id)
  );

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= pinned.length) return;
    const next = [...pinned];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    onUpdateBottomNav(next);
  };

  const handleDrop = (dropIndex: number) => {
    if (dragIndex === null || dragIndex === dropIndex) {
      setDragIndex(null);
      return;
    }
    const next = [...pinned];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(dropIndex, 0, moved);
    onUpdateBottomNav(next);
    setDragIndex(null);
  };

  const handleRemoveShortcut = (id: SectionId) => {
    if (ESSENTIAL_NAV.includes(id)) return;
    onUpdateBottomNav(pinned.filter((item) => item !== id));
  };

  const handleAddShortcut = (id: SectionId) => {
    if (pinned.includes(id) || pinned.length >= 5) return;
    onUpdateBottomNav([...pinned, id]);
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setAcctErr(null);
    setAcctSaved(null);
    try {
      await onUpdateAccount({
        username: acctUsername.trim(),
        email: acctEmail.trim(),
        contactNumber: acctPhone.trim(),
      });
      setAcctSaved('Account settings saved.');
    } catch (err) {
      setAcctErr(err instanceof Error ? err.message : 'Unable to save account settings.');
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassErr(null);
    setPassMsg(null);
    if (newPassword.length < 8) {
      setPassErr('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPassErr('New passwords do not match.');
      return;
    }
    try {
      const msg = await onChangePassword(currentPassword, newPassword);
      setPassMsg(msg);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setPassErr(err instanceof Error ? err.message : 'Could not update password.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 section-enter">
      {/* Header */}
      <section className="gold-wave-bg border border-[var(--border-gold)] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            {t(state.language, 'settings.title')}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            {t(state.language, 'settings.subtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="btn-tap inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/12 border border-red-500/35 text-xs font-semibold text-red-600 dark:text-red-300 hover:bg-red-500/20 whitespace-nowrap cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>{t(state.language, 'settings.signOut')}</span>
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column */}
        <div className="lg:col-span-6 space-y-6">
          {/* 1. Theme Appearance (Dark Mode default & Light Mode) */}
          <section className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              {state.theme === 'dark' ? (
                <Moon className="w-4 h-4 text-[var(--gold-accent)]" />
              ) : (
                <Sun className="w-4 h-4 text-[var(--gold-accent)]" />
              )}
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                {t(state.language, 'settings.appearance')}
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onSetTheme('dark')}
                className={`btn-tap p-4 rounded-2xl text-left flex items-center gap-3 cursor-pointer ${
                  state.theme === 'dark' ? 'glass-option-active' : 'glass-option'
                }`}
              >
                <Moon className="w-5 h-5 text-[var(--gold-accent)] shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    {t(state.language, 'auth.darkMode')}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">Black & Gold Glass</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => onSetTheme('light')}
                className={`btn-tap p-4 rounded-2xl text-left flex items-center gap-3 cursor-pointer ${
                  state.theme === 'light' ? 'glass-option-active' : 'glass-option'
                }`}
              >
                <Sun className="w-5 h-5 text-[var(--gold-accent)] shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    {t(state.language, 'auth.lightMode')}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">Alabaster Glass</div>
                </div>
              </button>
            </div>
          </section>

          {/* 1b. Multi-Language Preference */}
          <section className="surface-card rounded-2xl p-6 space-y-3.5">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[var(--gold-accent)]" />
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                {t(state.language, 'settings.languageTitle')}
              </h2>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              {t(state.language, 'settings.languageDesc')}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SUPPORTED_LANGUAGES.map((langOpt) => (
                <button
                  key={langOpt.code}
                  type="button"
                  onClick={() => onSetLanguage(langOpt.code)}
                  className={`btn-tap px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    state.language === langOpt.code ? 'glass-option-active' : 'glass-option'
                  }`}
                >
                  <div className="text-xs font-semibold text-[var(--text-primary)]">
                    {langOpt.nativeLabel}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">{langOpt.englishName}</div>
                </button>
              ))}
            </div>
          </section>

          {/* 2. Edit Career Survey */}
          <section className="surface-card rounded-2xl p-6 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Compass className="w-5 h-5 text-[var(--gold-accent)] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  {t(state.language, 'settings.surveyTitle')}
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {t(state.language, 'settings.surveyDesc')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenCareerSurvey}
              className="gold-button px-4 py-2 rounded-xl text-xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t(state.language, 'settings.editSurvey')}
            </button>
          </section>

          {/* 3. Profile Privacy */}
          <section className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[var(--gold-accent)]" />
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                {t(state.language, 'settings.privacyTitle')}
              </h2>
            </div>

            {(
              [
                {
                  key: 'anonymousMode' as const,
                  title: 'Anonymous Profile Mode',
                  desc: 'Show an anonymous avatar and keep your identity private across CareerOS.',
                },
                {
                  key: 'hideContactInfo' as const,
                  title: 'Hide Contact Information',
                  desc: 'Keep your email and phone number strictly hidden from public displays.',
                },
                {
                  key: 'hideRealName' as const,
                  title: 'Never Require Real Name',
                  desc: 'Use your chosen handle or anonymous alias everywhere.',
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
                  className="w-4 h-4 accent-[#F5B82E] cursor-pointer shrink-0"
                />
              </label>
            ))}
          </section>

          {/* 4. Notification Preferences */}
          <section className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[var(--gold-accent)]" />
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                {t(state.language, 'settings.notifTitle')}
              </h2>
            </div>

            {(
              [
                { key: 'skillUpdates' as const, label: 'New skill updates & emerging tech' },
                { key: 'learningRecommendations' as const, label: 'Recommended learning resources' },
                { key: 'deadlineReminders' as const, label: 'Saved opportunity deadline reminders' },
                { key: 'careerRecommendations' as const, label: 'Career path match updates' },
                { key: 'applicationUpdates' as const, label: 'Application-related updates' },
              ] as const
            ).map((pref) => (
              <label
                key={pref.key}
                className="flex items-center justify-between gap-4 py-1.5 cursor-pointer"
              >
                <span className="text-sm text-[var(--text-secondary)]">{pref.label}</span>
                <input
                  type="checkbox"
                  checked={state.notificationPrefs[pref.key]}
                  onChange={(e) => onUpdateNotificationPrefs({ [pref.key]: e.target.checked })}
                  className="w-4 h-4 accent-[#F5B82E] cursor-pointer shrink-0"
                />
              </label>
            ))}
          </section>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-6 space-y-6">
          {/* 5. Custom Navigation Editor (Drag & Drop + Up/Down + Add/Remove + Restore Default) */}
          <section className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[var(--gold-accent)]" />
                <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                  {t(state.language, 'settings.bottomNavTitle')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onUpdateBottomNav(DEFAULT_BOTTOM_NAV)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--gold-accent)] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t(state.language, 'settings.restoreDefault')}</span>
              </button>
            </div>

            <p className="text-xs text-[var(--text-muted)]">
              Drag and drop or use arrows to reorder up to 5 pinned shortcuts. Home and AURA stay protected so essential access is never lost.
            </p>

            {/* Active Pinned Shortcuts */}
            <div className="space-y-2">
              {pinned.map((id, idx) => {
                const meta = ALL_SECTION_ITEMS.find((i) => i.id === id);
                if (!meta) return null;
                const Icon = meta.icon;
                const isProtected = ESSENTIAL_NAV.includes(id);

                return (
                  <div
                    key={id}
                    draggable
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDrop(idx)}
                    className={`p-3 rounded-xl bg-[var(--bg-elevated)] border flex items-center justify-between gap-2 transition-colors ${
                      dragIndex === idx
                        ? 'border-[#F5B82E] opacity-75'
                        : 'border-[var(--border-hairline)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <GripVertical className="w-4 h-4 text-[var(--text-muted)] cursor-grab shrink-0" />
                      <Icon className="w-4 h-4 text-[var(--gold-accent)] shrink-0" />
                      <span className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {meta.label}
                      </span>
                      {isProtected && (
                        <Lock
                          className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0"
                          aria-label="Essential shortcut"
                        />
                      )}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveItem(idx, -1)}
                        aria-label={`Move ${meta.label} up`}
                        className="p-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === pinned.length - 1}
                        onClick={() => moveItem(idx, 1)}
                        aria-label={`Move ${meta.label} down`}
                        className="p-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      {!isProtected && (
                        <button
                          type="button"
                          onClick={() => handleRemoveShortcut(id)}
                          className="px-2 py-1 rounded-lg text-xs text-red-500 hover:bg-red-500/10 cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Available Shortcuts to Add */}
            {availableToAdd.length > 0 && (
              <div className="pt-2 space-y-2">
                <div className="text-xs font-medium text-[var(--text-muted)]">
                  Add shortcut ({pinned.length}/5 slots used)
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableToAdd.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      disabled={pinned.length >= 5}
                      onClick={() => handleAddShortcut(item.id)}
                      className="btn-tap px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--border-gold)] text-xs text-[var(--text-secondary)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      + {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* 6. Account Settings */}
          <section className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-[var(--gold-accent)]" />
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                {t(state.language, 'settings.accountTitle')}
              </h2>
            </div>

            <form onSubmit={handleSaveAccount} className="space-y-3">
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">Username / Alias</label>
                <input
                  type="text"
                  value={acctUsername}
                  onChange={(e) => setAcctUsername(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">Private Email</label>
                  <input
                    type="email"
                    value={acctEmail}
                    onChange={(e) => setAcctEmail(e.target.value)}
                    placeholder="Private email"
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--text-muted)] mb-1">
                    Contact Number (Optional)
                  </label>
                  <input
                    type="tel"
                    value={acctPhone}
                    onChange={(e) => setAcctPhone(e.target.value)}
                    placeholder="Private contact"
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  />
                </div>
              </div>

              {acctSaved && (
                <div className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{acctSaved}</span>
                </div>
              )}
              {acctErr && (
                <div className="text-xs text-red-500 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{acctErr}</span>
                </div>
              )}

              <button type="submit" className="gold-button px-4 py-2 rounded-xl text-xs cursor-pointer">
                Save Account Details
              </button>
            </form>
          </section>

          {/* 7. Password Management */}
          <section className="surface-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-[var(--gold-accent)]" />
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                {t(state.language, 'settings.passwordTitle')}
              </h2>
            </div>

            {authUser?.isGuest ? (
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                You are signed in with an anonymous guest session. Sign out and create an account if you want password-protected login.
              </p>
            ) : (
              <form onSubmit={handlePasswordSubmit} className="space-y-3">
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                  className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New password (8+ chars)"
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  />
                  <input
                    type="password"
                    required
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="w-full h-10 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-sm text-[var(--text-primary)]"
                  />
                </div>

                {passMsg && (
                  <div className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{passMsg}</span>
                  </div>
                )}
                {passErr && (
                  <div className="text-xs text-red-500 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{passErr}</span>
                  </div>
                )}

                <button type="submit" className="gold-button px-4 py-2 rounded-xl text-xs cursor-pointer">
                  Update Password
                </button>
              </form>
            )}
          </section>

          {/* 8. Data Backup & Reset */}
          <section className="surface-card rounded-2xl p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              {t(state.language, 'settings.workspaceData')}
            </h2>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onExportData}
                className="btn-tap glass-option inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-[var(--text-primary)] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[var(--gold-accent)]" />
                <span>{t(state.language, 'settings.exportBackup')}</span>
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="btn-tap glass-option inline-flex items-center gap-2 px-4 py-2 rounded-xl border-red-500/30 text-xs font-medium text-red-500 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t(state.language, 'settings.resetProgress')}</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-red-600 text-xs font-semibold text-white cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] text-xs text-[var(--text-secondary)] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
