import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  Trash2,
  ArrowUpRight,
  AlertCircle,
  Globe,
  Code2,
  BookOpen,
  PenTool,
  Compass,
} from 'lucide-react';
import { AuraMessage, LanguageCode, SectionId } from '../../types/career';
import { toSafeHttpUrl } from '../../utils/url';
import { getLanguageName, t } from '../../utils/i18n';

interface AuraSectionProps {
  messages: AuraMessage[];
  isTyping: boolean;
  error: string | null;
  language: LanguageCode;
  careerGoal: string;
  onSendMessage: (prompt: string, useWebSearch?: boolean) => void;
  onClearChat: () => void;
  onNavigate: (section: SectionId) => void;
}

/**
 * Refined, friendly human-style 2D portrait for AURA in black & gold.
 * Stays strictly contained inside the dedicated AURA tab.
 */
const AuraCharacterPortrait: React.FC<{ size?: 'sm' | 'md'; isThinking?: boolean }> = ({
  size = 'sm',
  isThinking = false,
}) => {
  const dims = size === 'md' ? 'w-14 h-14' : 'w-11 h-11';
  return (
    <div
      className={`${dims} rounded-2xl overflow-hidden border border-[var(--border-gold)] bg-gradient-to-b from-[#1C1810] to-[#0B0A08] flex items-center justify-center shrink-0 relative ${
        isThinking ? 'ring-2 ring-[#F5B82E]/50' : ''
      }`}
      aria-label="AURA companion portrait"
    >
      <svg
        viewBox="0 0 80 80"
        className="w-full h-full"
        role="img"
        aria-label="AURA human-style illustration"
      >
        <defs>
          <radialGradient id="auraGlow" cx="50%" cy="32%" r="60%">
            <stop offset="0%" stopColor="#F5B82E" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#0B0A08" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="goldTrim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FBE29D" />
            <stop offset="50%" stopColor="#F5B82E" />
            <stop offset="100%" stopColor="#B88318" />
          </linearGradient>
        </defs>

        {/* Subtle warm gold halo */}
        <rect width="80" height="80" fill="url(#auraGlow)" />

        {/* Back hair silhouette */}
        <path
          d="M20 38 C19 20, 29 12, 40 12 C51 12, 61 20, 60 38 C60 50, 57 58, 53 62 L27 62 C23 58, 20 50, 20 38 Z"
          fill="#171412"
        />

        {/* Black & gold tailored blazer shoulders */}
        <path
          d="M14 80 C16 64, 26 57, 40 57 C54 57, 64 64, 66 80 Z"
          fill="#11100E"
          stroke="url(#goldTrim)"
          strokeWidth="1.4"
        />
        {/* Gold lapel accent & inner collar */}
        <path d="M32 58 L40 69 L48 58" fill="none" stroke="url(#goldTrim)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="40" cy="64" r="1.8" fill="#F5B82E" />

        {/* Neck */}
        <rect x="35.5" y="48" width="9" height="11" rx="4" fill="#E8C2A0" />

        {/* Face */}
        <ellipse cx="40" cy="36" rx="13.5" ry="15.5" fill="#F1CEAE" />

        {/* Gold drop earrings */}
        <circle cx="26.5" cy="40" r="1.6" fill="#F5B82E" />
        <circle cx="53.5" cy="40" r="1.6" fill="#F5B82E" />

        {/* Front sweeping hair + subtle gold hair clip */}
        <path
          d="M25.5 34 C26 21, 33 15, 42 15 C51 15, 55 22, 54.5 34 C51 26, 46 23, 39 23 C33 23, 29 27, 25.5 34 Z"
          fill="#1D1916"
        />
        <line x1="48" y1="22" x2="53.5" y2="25" stroke="url(#goldTrim)" strokeWidth="1.6" strokeLinecap="round" />

        {/* Friendly human eyebrows */}
        <path d="M31.5 32.2 Q34.5 30.8 37.5 32.1" fill="none" stroke="#2D241E" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M42.5 32.1 Q45.5 30.8 48.5 32.2" fill="none" stroke="#2D241E" strokeWidth="1.2" strokeLinecap="round" />

        {/* Warm expressive eyes */}
        <circle cx="34.5" cy="35.8" r="1.8" fill="#1C1613" />
        <circle cx="35.1" cy="35.2" r="0.55" fill="#FFFDF8" />
        <circle cx="45.5" cy="35.8" r="1.8" fill="#1C1613" />
        <circle cx="46.1" cy="35.2" r="0.55" fill="#FFFDF8" />

        {/* Soft cheeks & gentle smile */}
        <ellipse cx="30.5" cy="39.5" rx="2.3" ry="1.1" fill="#E39A82" opacity="0.45" />
        <ellipse cx="49.5" cy="39.5" rx="2.3" ry="1.1" fill="#E39A82" opacity="0.45" />
        <path
          d="M36 42.5 Q40 45.6 44 42.5"
          fill="none"
          stroke="#9E5B48"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

const SUGGESTED_QUESTIONS = [
  {
    label: 'Code & Debug Anything',
    icon: Code2,
    prompt: 'Write a clean Python script that reads a CSV file and summarizes key metrics.',
    web: false,
  },
  {
    label: 'Explain Any Topic Clearly',
    icon: BookOpen,
    prompt: 'Explain how quantum computing differs from classical computing in simple language.',
    web: false,
  },
  {
    label: 'Write, Draft & Brainstorm',
    icon: PenTool,
    prompt: 'Help me draft a concise, standout email reaching out to a professor for a research internship.',
    web: false,
  },
  {
    label: 'Live Jobs, Research & News',
    icon: Compass,
    prompt: 'What major government and private internships, scholarships, or fellowships are currently open?',
    web: true,
  },
];

const QUICK_REPLIES = [
  'Explain this concept step by step',
  'Help me write a cover letter',
  'Search live scholarships & internships',
  'Solve a math or coding problem with me',
];

export const AuraSection: React.FC<AuraSectionProps> = ({
  messages,
  isTyping,
  error,
  language,
  careerGoal,
  onSendMessage,
  onClearChat,
  onNavigate,
}) => {
  const [input, setInput] = useState('');
  const [useWebSearch, setUseWebSearch] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;
    onSendMessage(input.trim(), useWebSearch);
    setInput('');
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-11.5rem)] min-h-[540px] surface-card rounded-3xl overflow-hidden section-enter">
      {/* Dedicated In-Tab AURA Companion Header */}
      <div className="px-5 sm:px-6 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3 bg-[var(--bg-surface)]">
        <div className="flex items-center gap-3.5 min-w-0">
          <AuraCharacterPortrait size="sm" isThinking={isTyping} />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-base font-bold text-[var(--text-primary)] leading-tight">
                AURA
              </h1>
              <span className="text-[11px] font-medium text-[var(--gold-accent)]">
                · {getLanguageName(language)}
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
              {t(language, 'aura.subtitle')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setUseWebSearch((v) => !v)}
            title="Toggle live Google Search grounding for your next question"
            className={`btn-tap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
              useWebSearch
                ? 'bg-[#F5B82E]/18 border-[#F5B82E] text-[var(--gold-accent)]'
                : 'bg-[var(--bg-elevated)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:border-[var(--border-gold)]'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t(language, 'aura.webSearch')}</span>
          </button>

          <button
            type="button"
            onClick={onClearChat}
            className="btn-tap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] hover:border-[var(--border-gold)] text-xs font-medium text-[var(--text-secondary)] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t(language, 'aura.clearChat')}</span>
          </button>
        </div>
      </div>

      {/* Chat Conversation Stream */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4">
        {/* Compact In-Tab Companion Intro when conversation starts */}
        {messages.length <= 1 && (
          <div className="surface-card-gold rounded-2xl p-4 sm:p-5 flex items-center gap-4">
            <AuraCharacterPortrait size="md" isThinking={isTyping} />
            <div className="min-w-0 space-y-1">
              <div className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)]">
                {t(language, 'aura.greetingTitle')}
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {t(language, 'aura.greetingDesc')}
                {careerGoal ? (
                  <>
                    {' '}
                    <span className="text-[var(--gold-accent)] font-medium">· {careerGoal}</span>
                  </>
                ) : null}
              </p>
            </div>
          </div>
        )}

        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed space-y-2.5 ${
                  isUser
                    ? 'gold-button !font-normal text-[#0B0A08] rounded-br-sm'
                    : 'bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[var(--text-primary)] rounded-bl-sm'
                }`}
              >
                <div className="whitespace-pre-wrap break-words">{msg.text}</div>

                {/* Public Web / Grounded Resource Links */}
                {!isUser && msg.sources && msg.sources.length > 0 && (
                  <div className="pt-2.5 border-t border-[var(--border-hairline)] space-y-1.5">
                    <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                      {t(language, 'aura.sourcesLabel')}
                    </div>
                    <div className="flex flex-col gap-1">
                      {msg.sources.map((src) => {
                        const safe = toSafeHttpUrl(src.uri);
                        if (!safe) return null;
                        return (
                          <a
                            key={safe}
                            href={safe}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-[var(--gold-accent)] hover:underline truncate"
                          >
                            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{src.title}</span>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}

                {!isUser && msg.suggestedAction && (
                  <button
                    type="button"
                    onClick={() => onNavigate(msg.suggestedAction!.section)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--gold-accent)] hover:underline cursor-pointer"
                  >
                    <span>{msg.suggestedAction.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <div
                  className={`text-[10px] tabular-nums ${
                    isUser ? 'text-[#0B0A08]/65 text-right' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {isUser ? 'You' : 'AURA'} · {msg.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {/* Suggested Starter Questions (shown when conversation is fresh) */}
        {messages.length <= 1 && !isTyping && (
          <div className="pt-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SUGGESTED_QUESTIONS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onSendMessage(item.prompt, item.web || useWebSearch)}
                  className="btn-tap p-3.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] hover:border-[var(--border-gold)] text-left flex items-start gap-3 cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-[var(--gold-accent)] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-primary)]">
                      {item.label}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] mt-0.5 line-clamp-2">
                      {item.prompt}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex justify-start">
            <div className="glass-option px-4 py-3 rounded-2xl rounded-bl-sm inline-flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <span className="inline-flex gap-1" aria-hidden="true">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--gold-accent)] animate-bounce [animation-delay:-0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--gold-accent)] animate-bounce [animation-delay:-0.1s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--gold-accent)] animate-bounce" />
              </span>
              <span>{t(language, 'aura.thinking')}</span>
            </div>
          </div>
        )}

        {/* Error Display */}
        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/35 text-xs text-red-500 dark:text-red-300 flex items-start justify-between gap-3"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
            {(() => {
              const lastUser = [...messages].reverse().find((m) => m.sender === 'user');
              if (!lastUser) return null;
              return (
                <button
                  type="button"
                  disabled={isTyping}
                  onClick={() => onSendMessage(lastUser.text, useWebSearch)}
                  className="px-2.5 py-1 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/35 text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t(language, 'common.retry')}
                </button>
              );
            })()}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Quick Replies + Message Composer */}
      <div className="px-4 sm:px-6 py-3.5 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
          {QUICK_REPLIES.map((qr) => (
            <button
              key={qr}
              type="button"
              disabled={isTyping}
              onClick={() => onSendMessage(qr, useWebSearch)}
              className="btn-tap px-3 py-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] hover:border-[var(--border-gold)] text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 disabled:opacity-50 cursor-pointer"
            >
              {qr}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t(language, 'aura.placeholder')}
            className="flex-1 h-11 px-4 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
          <button
            type="submit"
            disabled={isTyping || !input.trim()}
            aria-label="Send message"
            className="gold-button w-11 h-11 rounded-xl flex items-center justify-center shrink-0 disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
