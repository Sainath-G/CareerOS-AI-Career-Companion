import React from 'react';
import {
  Home,
  Compass,
  Layers,
  BookOpen,
  Code2,
  Briefcase,
  IdCard,
  MessageSquareText,
  User,
  Settings,
  GraduationCap,
  X,
} from 'lucide-react';
import { LanguageCode, SectionId } from '../../types/career';
import { getSectionLabel, t } from '../../utils/i18n';

interface SidebarProps {
  activeSection: SectionId;
  language: LanguageCode;
  onSelectSection: (section: SectionId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const PRIMARY_NAV: {
  id: SectionId;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', icon: Home },
  { id: 'discover', icon: Compass },
  { id: 'roadmap', icon: Layers },
  { id: 'learn', icon: BookOpen },
  { id: 'projects', icon: Code2 },
  { id: 'opportunities', icon: Briefcase },
  { id: 'identity', icon: IdCard },
  { id: 'aura', icon: MessageSquareText },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  language,
  onSelectSection,
  mobileOpen,
  onCloseMobile,
}) => {
  const handleSelect = (id: SectionId) => {
    onSelectSection(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex flex-col h-full glass-chrome border-r border-[var(--border-hairline)] relative overflow-hidden">
      {/* Brand Header */}
      <div className="px-6 pt-6 pb-5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-3 text-left group cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl glass-option-active flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5 text-[var(--gold-accent)]" />
          </div>
          <div>
            <div className="font-display text-lg font-bold tracking-tight leading-none text-[var(--text-primary)]">
              Career<span className="text-[var(--gold-accent)]">OS</span>
            </div>
            <div className="text-[11px] text-[var(--text-muted)] mt-1">
              {t(language, 'nav.brandSub')}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden glass-option p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Navigation */}
      <nav aria-label="Sidebar navigation" className="px-3.5 flex-1 space-y-1 overflow-y-auto pb-4">
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`btn-tap w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                active
                  ? 'sidebar-active text-[var(--text-primary)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] border border-transparent'
              }`}
            >
              <Icon
                className={`w-[18px] h-[18px] shrink-0 ${
                  active ? 'text-[var(--gold-accent)]' : 'text-[var(--text-muted)]'
                }`}
              />
              <span className="truncate">{getSectionLabel(language, item.id)}</span>
            </button>
          );
        })}

        <div className="my-3.5 mx-3 h-px bg-[var(--border-hairline)]" />

        <button
          type="button"
          onClick={() => handleSelect('profile')}
          className={`btn-tap w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
            activeSection === 'profile'
              ? 'sidebar-active text-[var(--text-primary)] font-semibold'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] border border-transparent'
          }`}
        >
          <User
            className={`w-[18px] h-[18px] shrink-0 ${
              activeSection === 'profile' ? 'text-[var(--gold-accent)]' : 'text-[var(--text-muted)]'
            }`}
          />
          <span className="truncate">{getSectionLabel(language, 'profile')}</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelect('settings')}
          className={`btn-tap w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
            activeSection === 'settings'
              ? 'sidebar-active text-[var(--text-primary)] font-semibold'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] border border-transparent'
          }`}
        >
          <Settings
            className={`w-[18px] h-[18px] shrink-0 ${
              activeSection === 'settings' ? 'text-[var(--gold-accent)]' : 'text-[var(--text-muted)]'
            }`}
          />
          <span className="truncate">{getSectionLabel(language, 'settings')}</span>
        </button>
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 z-30">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-md"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-72 max-w-[82vw] h-full z-10">{navContent}</div>
        </div>
      )}
    </>
  );
};
