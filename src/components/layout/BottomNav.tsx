import React, { useState } from 'react';
import {
  Home,
  Compass,
  Layers,
  BookOpen,
  Code2,
  Briefcase,
  IdCard,
  MessageSquare,
  User,
  Settings,
  MoreHorizontal,
  X,
} from 'lucide-react';
import { LanguageCode, SectionId } from '../../types/career';
import { getSectionLabel, t } from '../../utils/i18n';

interface BottomNavProps {
  activeSection: SectionId;
  language: LanguageCode;
  pinnedItems: SectionId[];
  onSelectSection: (section: SectionId) => void;
}

export const NAV_REGISTRY: Record<
  SectionId,
  { label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }
> = {
  home: { label: 'Home', shortLabel: 'Home', icon: Home },
  discover: { label: 'Discover', shortLabel: 'Discover', icon: Compass },
  roadmap: { label: 'Roadmap', shortLabel: 'Roadmap', icon: Layers },
  learn: { label: 'Learn & Upskill', shortLabel: 'Learn', icon: BookOpen },
  projects: { label: 'Build & Showcase', shortLabel: 'Projects', icon: Code2 },
  opportunities: { label: 'Opportunities', shortLabel: 'Opps', icon: Briefcase },
  identity: { label: 'Professional Identity', shortLabel: 'Identity', icon: IdCard },
  aura: { label: 'AURA Mentor', shortLabel: 'AURA', icon: MessageSquare },
  profile: { label: 'Profile', shortLabel: 'Profile', icon: User },
  settings: { label: 'Settings', shortLabel: 'Settings', icon: Settings },
};

const ALL_SECTIONS: SectionId[] = [
  'home',
  'discover',
  'roadmap',
  'learn',
  'projects',
  'opportunities',
  'identity',
  'aura',
  'profile',
  'settings',
];

export const ALL_SECTION_ITEMS = ALL_SECTIONS.map((id) => ({
  id,
  ...NAV_REGISTRY[id],
}));

export const BottomNav: React.FC<BottomNavProps> = ({
  activeSection,
  language,
  pinnedItems,
  onSelectSection,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);

  const visiblePinned = pinnedItems.slice(0, 5);
  const overflowItems = ALL_SECTIONS.filter((id) => !visiblePinned.includes(id));
  const isOverflowActive = overflowItems.includes(activeSection);

  const handleNav = (id: SectionId) => {
    onSelectSection(id);
    setMoreOpen(false);
  };

  return (
    <>
      {/* More Sheet Drawer — Windows Glass */}
      {moreOpen && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/55 backdrop-blur-md">
          <div className="fixed inset-0" onClick={() => setMoreOpen(false)} aria-hidden="true" />
          <div className="relative z-10 w-full max-w-xl mx-3 mb-20 surface-card-gold rounded-3xl p-5 space-y-4 section-enter">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {t(language, 'nav.moreWorkspaces')}
                </h3>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {t(language, 'nav.moreHint')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close more menu"
                className="glass-option p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {overflowItems.map((id) => {
                const meta = NAV_REGISTRY[id];
                const Icon = meta.icon;
                const active = activeSection === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleNav(id)}
                    className={`btn-tap p-3.5 rounded-xl flex items-center gap-3 text-left cursor-pointer ${
                      active
                        ? 'glass-option-active text-[var(--gold-accent)]'
                        : 'glass-option text-[var(--text-primary)]'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[var(--gold-accent)] shrink-0" />
                    <span className="text-xs font-semibold truncate">
                      {getSectionLabel(language, id)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation Bar — Windows Glass */}
      <nav
        aria-label="Bottom navigation"
        className="fixed bottom-0 left-0 right-0 lg:left-64 z-30 glass-chrome border-t border-[var(--border-hairline)] px-1 sm:px-4"
      >
        <div className="max-w-3xl mx-auto h-16 flex items-center justify-around">
          {visiblePinned.map((id) => {
            const meta = NAV_REGISTRY[id];
            const Icon = meta.icon;
            const active = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNav(id)}
                className={`btn-tap relative flex flex-col items-center justify-center gap-1 min-w-[52px] min-h-[44px] px-2 py-1 rounded-xl transition-colors cursor-pointer ${
                  active
                    ? 'text-[var(--gold-accent)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {active && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-7 h-0.5 rounded-full bg-[var(--gold-accent)]" />
                )}
                <Icon className="w-[19px] h-[19px]" />
                <span className="text-[10px] sm:text-[11px] font-medium whitespace-nowrap max-w-[68px] truncate">
                  {language === 'en' ? meta.shortLabel : getSectionLabel(language, id)}
                </span>
              </button>
            );
          })}

          {/* Fixed More Button */}
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            className={`btn-tap relative flex flex-col items-center justify-center gap-1 min-w-[52px] min-h-[44px] px-2 py-1 rounded-xl transition-colors cursor-pointer ${
              moreOpen || isOverflowActive
                ? 'text-[var(--gold-accent)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            {(moreOpen || isOverflowActive) && (
              <span className="absolute top-0 left-1/2 -translate-x-1/2 w-7 h-0.5 rounded-full bg-[var(--gold-accent)]" />
            )}
            <MoreHorizontal className="w-[19px] h-[19px]" />
            <span className="text-[10px] sm:text-[11px] font-medium whitespace-nowrap">
              {t(language, 'nav.more')}
            </span>
          </button>
        </div>
      </nav>
    </>
  );
};
