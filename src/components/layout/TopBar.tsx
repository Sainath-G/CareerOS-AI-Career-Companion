import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  User,
  Menu,
  Plus,
  MessageSquareText,
  Check,
  X,
  Globe,
} from 'lucide-react';
import { CareerOSState, LanguageCode, SectionId } from '../../types/career';
import { CAREER_PATHS } from '../../data/initialData';
import { SUPPORTED_LANGUAGES, getSectionLabel, t } from '../../utils/i18n';

interface TopBarProps {
  activeSection: SectionId;
  state: CareerOSState;
  onNavigate: (section: SectionId) => void;
  onChangeLanguage: (language: LanguageCode) => void;
  onOpenMobileMenu: () => void;
  onOpenCreatePost: () => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllRead: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  state,
  onNavigate,
  onChangeLanguage,
  onOpenMobileMenu,
  onOpenCreatePost,
  onMarkNotificationRead,
  onMarkAllRead,
}) => {
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const trimmed = query.trim().toLowerCase();
  const searchResults = trimmed
    ? [
        ...CAREER_PATHS.filter(
          (c) =>
            c.title.toLowerCase().includes(trimmed) ||
            c.domain.toLowerCase().includes(trimmed) ||
            c.industry.toLowerCase().includes(trimmed)
        ).map((c) => ({
          id: `c-${c.id}`,
          title: c.title,
          category: getSectionLabel(state.language, 'discover'),
          section: 'discover' as SectionId,
        })),
        ...state.courses
          .filter(
            (c) =>
              c.title.toLowerCase().includes(trimmed) || c.category.toLowerCase().includes(trimmed)
          )
          .map((c) => ({
            id: `crs-${c.id}`,
            title: c.title,
            category: getSectionLabel(state.language, 'learn'),
            section: 'learn' as SectionId,
          })),
        ...state.projects
          .filter(
            (p) =>
              p.title.toLowerCase().includes(trimmed) ||
              p.techStack.some((tk) => tk.toLowerCase().includes(trimmed))
          )
          .map((p) => ({
            id: `p-${p.id}`,
            title: p.title,
            category: getSectionLabel(state.language, 'projects'),
            section: 'projects' as SectionId,
          })),
        ...state.opportunities
          .filter(
            (o) =>
              o.title.toLowerCase().includes(trimmed) ||
              o.organization.toLowerCase().includes(trimmed) ||
              o.category.toLowerCase().includes(trimmed)
          )
          .map((o) => ({
            id: `o-${o.id}`,
            title: o.title,
            category: o.category,
            section: 'opportunities' as SectionId,
          })),
        ...state.feedPosts
          .filter(
            (f) =>
              f.title.toLowerCase().includes(trimmed) || f.category.toLowerCase().includes(trimmed)
          )
          .map((f) => ({
            id: `f-${f.id}`,
            title: f.title,
            category: getSectionLabel(state.language, 'home'),
            section: 'home' as SectionId,
          })),
      ].slice(0, 7)
    : [];

  return (
    <header className="sticky top-0 z-20 glass-chrome border-b border-[var(--border-hairline)] px-3 sm:px-6 lg:px-8 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-2.5 sm:gap-4">
        {/* Left: Menu (mobile) + Profile Avatar + Section Title */}
        <div className="flex items-center gap-2.5 min-w-0 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open menu"
            className="lg:hidden glass-option w-9 h-9 rounded-xl flex items-center justify-center text-[var(--text-primary)] shrink-0 cursor-pointer"
          >
            <Menu className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            aria-label={getSectionLabel(state.language, 'profile')}
            title={state.privacy.anonymousMode ? 'Anonymous Profile' : state.profile.alias}
            className="btn-tap glass-option-active w-9 h-9 rounded-full overflow-hidden flex items-center justify-center text-[var(--gold-accent)] shrink-0 cursor-pointer"
          >
            {state.profile.avatarDataUrl && !state.privacy.anonymousMode ? (
              <img
                src={state.profile.avatarDataUrl}
                alt="Profile avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-4 h-4" />
            )}
          </button>

          <span className="hidden md:inline font-display text-base font-bold text-[var(--text-primary)] whitespace-nowrap">
            {getSectionLabel(state.language, activeSection)}
          </span>
        </div>

        {/* Center: Glass Search Bar */}
        <div ref={searchRef} className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder={t(state.language, 'topbar.searchPlaceholder')}
            aria-label="Search CareerOS"
            className="w-full h-10 pl-10 pr-8 rounded-full glass-option focus:border-[var(--gold-accent)] focus:outline-none text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {searchOpen && trimmed && (
            <div className="absolute left-0 right-0 mt-2 rounded-2xl surface-card-gold overflow-hidden z-40">
              {searchResults.length > 0 ? (
                <div className="py-1.5">
                  {searchResults.map((res) => (
                    <button
                      key={res.id}
                      type="button"
                      onClick={() => {
                        onNavigate(res.section);
                        setSearchOpen(false);
                        setQuery('');
                      }}
                      className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5B82E]/12 transition-colors cursor-pointer"
                    >
                      <span className="text-sm text-[var(--text-primary)] truncate">{res.title}</span>
                      <span className="text-[11px] font-medium text-[var(--gold-accent)] shrink-0">
                        {res.category}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="px-4 py-5 text-center text-xs text-[var(--text-muted)]">
                  {t(state.language, 'topbar.noMatches')}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Quick Language Switcher + Create (+) + Messages (AURA) + Notification Bell */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div ref={langRef} className="relative">
            <button
              type="button"
              onClick={() => setLangOpen((prev) => !prev)}
              aria-label={t(state.language, 'auth.languageLabel')}
              className="btn-tap glass-option h-9 px-2.5 rounded-full flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[var(--gold-accent)]" />
              <span className="hidden sm:inline uppercase">{state.language}</span>
            </button>

            {langOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-2xl surface-card-gold p-1.5 z-40 section-enter space-y-1">
                {SUPPORTED_LANGUAGES.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => {
                      onChangeLanguage(opt.code);
                      setLangOpen(false);
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-left flex items-center justify-between text-xs transition-colors cursor-pointer ${
                      state.language === opt.code
                        ? 'glass-option-active text-[var(--gold-accent)] font-semibold'
                        : 'text-[var(--text-primary)] hover:bg-[#F5B82E]/10'
                    }`}
                  >
                    <span>{opt.nativeLabel}</span>
                    <span className="text-[11px] text-[var(--text-muted)]">{opt.englishName}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenCreatePost}
            aria-label={t(state.language, 'home.postBtn')}
            title={t(state.language, 'home.createPostTitle')}
            className="btn-tap w-9 h-9 rounded-full gold-button flex items-center justify-center cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('aura')}
            aria-label={getSectionLabel(state.language, 'aura')}
            title={getSectionLabel(state.language, 'aura')}
            className={`btn-tap w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              activeSection === 'aura'
                ? 'glass-option-active text-[var(--gold-accent)]'
                : 'glass-option text-[var(--text-secondary)]'
            }`}
          >
            <MessageSquareText className="w-[17px] h-[17px]" />
          </button>

          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label={t(state.language, 'topbar.notifications')}
              className="btn-tap glass-option relative w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
            >
              <Bell className="w-[17px] h-[17px]" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#F5B82E] text-[#0B0A08] text-[10px] font-bold font-mono tabular-nums flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl surface-card-gold overflow-hidden z-40 section-enter">
                <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                    {t(state.language, 'topbar.notifications')} ({unreadCount}{' '}
                    {t(state.language, 'topbar.unread')})
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--gold-accent)] hover:underline cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{t(state.language, 'topbar.markAllRead')}</span>
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-hairline)]">
                  {state.notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-[var(--text-muted)]">
                      {t(state.language, 'topbar.noNotifications')}
                    </div>
                  ) : (
                    state.notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          onMarkNotificationRead(n.id);
                          onNavigate(n.targetSection);
                          setNotifOpen(false);
                        }}
                        className={`w-full px-4 py-3 text-left hover:bg-[#F5B82E]/[0.08] transition-colors cursor-pointer ${
                          !n.read ? 'bg-[#F5B82E]/[0.06]' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                            {n.title}
                          </span>
                          <span className="text-[11px] text-[var(--text-muted)] tabular-nums shrink-0">
                            {n.time}
                          </span>
                        </div>
                        <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                          {n.message}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
