import React, { useState } from 'react';
import {
  GraduationCap,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  Phone,
  ArrowRight,
  ShieldCheck,
  Loader2,
  Sun,
  Moon,
  Globe,
} from 'lucide-react';
import { AuthUser, LanguageCode, ThemeMode } from '../../types/career';
import { SUPPORTED_LANGUAGES, t } from '../../utils/i18n';
import {
  loginAccount,
  registerAccount,
  requestPasswordRecovery,
  startAnonymousGuestSession,
} from '../../services/authService';

interface AuthScreenProps {
  theme: ThemeMode;
  language: LanguageCode;
  onToggleTheme: () => void;
  onChangeLanguage: (lang: LanguageCode) => void;
  onAuthenticated: (token: string, user: AuthUser, isNewRegistration: boolean) => void;
}

type AuthMode = 'login' | 'register' | 'forgot';

export const AuthScreen: React.FC<AuthScreenProps> = ({
  theme,
  language,
  onToggleTheme,
  onChangeLanguage,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register fields
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [contactNumber, setContactNumber] = useState('');

  // Forgot password field
  const [recoveryId, setRecoveryId] = useState('');

  const clearFeedback = () => {
    setError(null);
    setInfoMessage(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (!identifier.trim() || !loginPassword) {
      setError('Please enter your email or username and password.');
      return;
    }
    setLoading(true);
    try {
      const res = await loginAccount({
        identifier: identifier.trim(),
        password: loginPassword,
      });
      onAuthenticated(res.token, res.user, false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (username.trim().length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await registerAccount({
        username: username.trim(),
        email: email.trim(),
        password,
        contactNumber: contactNumber.trim() || undefined,
      });
      onAuthenticated(res.token, res.user, true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (!recoveryId.trim()) {
      setError('Enter your registered email or username.');
      return;
    }
    setLoading(true);
    try {
      const res = await requestPasswordRecovery(recoveryId.trim());
      setInfoMessage(res.message);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Recovery request failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = async () => {
    clearFeedback();
    setLoading(true);
    try {
      const res = await startAnonymousGuestSession();
      onAuthenticated(res.token, res.user, true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not start anonymous session.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar */}
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between gap-2 min-w-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[var(--gold-soft-bg)] border border-[var(--border-gold)] flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5 text-[var(--gold-accent)]" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-lg font-bold tracking-tight leading-none">
              Career<span className="text-[var(--gold-accent)]">OS</span>
            </div>
            <div className="text-[11px] text-[var(--text-muted)] mt-1 truncate">
              {t(language, 'auth.tagline')}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="relative inline-flex items-center">
            <Globe className="w-3.5 h-3.5 text-[var(--gold-accent)] absolute left-3 pointer-events-none" />
            <select
              aria-label={t(language, 'auth.languageLabel')}
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
              className="h-10 max-w-[140px] sm:max-w-none pl-8 pr-7 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-[var(--border-gold)] focus:border-[var(--gold-accent)] focus:outline-none text-xs font-medium text-[var(--text-primary)] truncate cursor-pointer"
            >
              {SUPPORTED_LANGUAGES.map((langOpt) => (
                <option key={langOpt.code} value={langOpt.code}>
                  {langOpt.nativeLabel} ({langOpt.englishName})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            className="glass-option btn-tap h-10 px-3 sm:px-3.5 rounded-xl text-xs font-medium text-[var(--text-secondary)] inline-flex items-center gap-2 cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-[var(--gold-accent)]" />
                <span className="hidden sm:inline">{t(language, 'auth.lightMode')}</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[var(--gold-accent)]" />
                <span className="hidden sm:inline">{t(language, 'auth.darkMode')}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Auth Grid */}
      <main className="max-w-5xl w-full mx-auto my-6 sm:my-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center min-w-0">
        {/* Left Editorial Brand Value */}
        <div className="lg:col-span-6 space-y-5 min-w-0">
          <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight text-[var(--text-primary)]">
            {t(language, 'auth.heroTitleStart')}{' '}
            <span className="text-[var(--gold-accent)]">{t(language, 'auth.heroTitleGold')}</span>
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-lg">
            {t(language, 'auth.heroSubtitle')}
          </p>

          <div className="grid grid-cols-2 gap-3 pt-1 max-w-lg">
            {[
              { title: 'Live Internet Feed', desc: 'Gov & private jobs, internships, news' },
              { title: 'Discover & Roadmap', desc: 'Beginner to advanced sequences' },
              { title: 'Build & Identity', desc: 'Projects, certificates & resume' },
              { title: 'AURA Assistant', desc: 'Answers any question in your language' },
            ].map((item) => (
              <div
                key={item.title}
                className="surface-card rounded-xl p-3.5 min-w-0"
              >
                <div className="font-display text-xs font-semibold text-[var(--text-primary)]">
                  {item.title}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] mt-1 leading-relaxed">{item.desc}</div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] pt-1">
            <ShieldCheck className="w-4 h-4 text-[var(--gold-accent)] shrink-0" />
            <span>{t(language, 'auth.privacyNote')}</span>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-6 min-w-0">
          <div className="surface-card-gold rounded-2xl p-5 sm:p-8 max-w-md w-full mx-auto space-y-5">
            {/* Inline Sign-In Language Picker */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-[var(--text-muted)] inline-flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[var(--gold-accent)]" />
                  <span>{t(language, 'auth.languageLabel')}</span>
                </span>
                <span className="text-[11px] font-medium text-[var(--gold-accent)]">
                  {SUPPORTED_LANGUAGES.find((l) => l.code === language)?.nativeLabel}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {SUPPORTED_LANGUAGES.map((langOpt) => (
                  <button
                    key={langOpt.code}
                    type="button"
                    aria-pressed={language === langOpt.code}
                    onClick={() => onChangeLanguage(langOpt.code)}
                    className={`btn-tap px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      language === langOpt.code
                        ? 'glass-option-active'
                        : 'glass-option text-[var(--text-secondary)]'
                    }`}
                  >
                    {langOpt.nativeLabel}
                  </button>
                ))}
              </div>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)]">
              <button
                type="button"
                aria-pressed={mode === 'login'}
                onClick={() => {
                  setMode('login');
                  clearFeedback();
                }}
                className={`py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'gold-button'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t(language, 'auth.signIn')}
              </button>
              <button
                type="button"
                aria-pressed={mode === 'register'}
                onClick={() => {
                  setMode('register');
                  clearFeedback();
                }}
                className={`py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  mode === 'register'
                    ? 'gold-button'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {t(language, 'auth.createAccount')}
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-red-500/10 border border-red-500/35 text-xs text-red-500 dark:text-red-300"
              >
                {error}
              </div>
            )}

            {infoMessage && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/35 text-xs text-emerald-700 dark:text-emerald-300">
                {infoMessage}
              </div>
            )}

            {/* LOGIN FORM */}
            {mode === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label
                    htmlFor="auth-login-identifier"
                    className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
                  >
                    {t(language, 'auth.emailOrUser')}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-login-identifier"
                      type="text"
                      required
                      autoComplete="username"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="username or email@domain.com"
                      className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="auth-login-password"
                      className="text-xs font-medium text-[var(--text-secondary)]"
                    >
                      {t(language, 'auth.password')}
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        clearFeedback();
                      }}
                      className="text-xs font-medium text-[var(--gold-accent)] hover:underline cursor-pointer"
                    >
                      {t(language, 'auth.forgotPassword')}
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full h-11 pl-10 pr-10 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer p-1"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-xl gold-button text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>{t(language, 'auth.signIn')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* REGISTER FORM */}
            {mode === 'register' && (
              <form onSubmit={handleRegister} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="auth-register-username"
                    className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
                  >
                    {t(language, 'auth.username')}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-register-username"
                      type="text"
                      required
                      minLength={3}
                      maxLength={32}
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Choose a display handle"
                      className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-register-email"
                    className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
                  >
                    {t(language, 'auth.emailAddress')}
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-register-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@university.edu"
                      className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="auth-register-password"
                      className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
                    >
                      {t(language, 'auth.password')}
                    </label>
                    <div className="relative">
                      <input
                        id="auth-register-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 8 chars"
                        className="w-full h-10 pl-3.5 pr-9 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer p-1"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="auth-register-confirm"
                      className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
                    >
                      {t(language, 'auth.confirmPassword')}
                    </label>
                    <input
                      id="auth-register-confirm"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full h-10 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-register-phone"
                    className="block text-xs font-medium text-[var(--text-secondary)] mb-1"
                  >
                    {t(language, 'auth.contactNumber')}{' '}
                    <span className="text-[var(--text-muted)]">
                      {t(language, 'auth.optionalPrivate')}
                    </span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-register-phone"
                      type="tel"
                      autoComplete="tel"
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      placeholder="+91 / +1 (optional)"
                      className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-xl gold-button text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>{t(language, 'auth.createAccount')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* FORGOT PASSWORD FORM */}
            {mode === 'forgot' && (
              <form onSubmit={handleForgot} className="space-y-4">
                <div>
                  <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                    Recover Account Access
                  </h2>
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    Enter your email address or username to request recovery steps.
                  </p>
                </div>

                <input
                  type="text"
                  required
                  aria-label="Email or username"
                  autoComplete="username"
                  value={recoveryId}
                  onChange={(e) => setRecoveryId(e.target.value)}
                  placeholder="Email or username"
                  className="w-full h-11 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)]"
                />

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      clearFeedback();
                    }}
                    className="btn-tap h-10 px-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--text-secondary)] cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 h-10 rounded-xl gold-button text-xs inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Request Reset'}
                  </button>
                </div>
              </form>
            )}

            {/* Divider + Anonymous Mode */}
            <div className="pt-2 border-t border-[var(--border-hairline)] space-y-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={handleGuest}
                className="glass-option btn-tap w-full h-11 rounded-xl text-xs font-semibold text-[var(--text-primary)] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[var(--gold-accent)]" />
                <span>{t(language, 'auth.continueAnonymously')}</span>
              </button>
              <p className="text-[11px] text-center text-[var(--text-muted)]">
                {t(language, 'auth.privacyNote')}
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="max-w-5xl w-full mx-auto text-center text-xs text-[var(--text-muted)] py-2">
        CareerOS · Built for students and young people finding their career path
      </footer>
    </div>
  );
};
