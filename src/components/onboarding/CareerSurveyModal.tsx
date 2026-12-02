import React, { useEffect, useState } from 'react';
import { Check, ArrowRight, X, Plus, Globe } from 'lucide-react';
import { CareerSurveyAnswers, LanguageCode } from '../../types/career';
import { ALL_INTEREST_OPTIONS, CAREER_PATHS } from '../../data/initialData';
import { SUPPORTED_LANGUAGES, t } from '../../utils/i18n';

interface CareerSurveyModalProps {
  open: boolean;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  initialAnswers: CareerSurveyAnswers;
  onComplete: (answers: CareerSurveyAnswers) => void;
  onSkip: () => void;
}

const SKILL_SUGGESTIONS = [
  'Electrical Circuits',
  'Power Systems',
  'Python',
  'MATLAB & Simulink',
  'Embedded C',
  'PLC & Automation',
  'Power Electronics',
  'Communication',
  'Aptitude',
  'Interview Prep',
  'Git & GitHub',
  'PCB Design',
];

export const CareerSurveyModal: React.FC<CareerSurveyModalProps> = ({
  open,
  language,
  onChangeLanguage,
  initialAnswers,
  onComplete,
  onSkip,
}) => {
  const [studying, setStudying] = useState(initialAnswers.studying);
  const [branch, setBranch] = useState(initialAnswers.branch);
  const [interests, setInterests] = useState<string[]>(initialAnswers.interests);
  const [currentSkills, setCurrentSkills] = useState<string[]>(initialAnswers.currentSkills);
  const [interestedCareer, setInterestedCareer] = useState(initialAnswers.interestedCareer);
  const [careerGoals, setCareerGoals] = useState(initialAnswers.careerGoals);
  const [skillsToImprove, setSkillsToImprove] = useState<string[]>(initialAnswers.skillsToImprove);
  const [customSkill, setCustomSkill] = useState('');

  // Keep form synced whenever modal opens for a fresh or updated account
  useEffect(() => {
    if (open) {
      setStudying(initialAnswers.studying);
      setBranch(initialAnswers.branch);
      setInterests(initialAnswers.interests);
      setCurrentSkills(initialAnswers.currentSkills);
      setInterestedCareer(initialAnswers.interestedCareer);
      setCareerGoals(initialAnswers.careerGoals);
      setSkillsToImprove(initialAnswers.skillsToImprove);
      setCustomSkill('');
    }
  }, [open, initialAnswers]);

  if (!open) return null;

  const toggleItem = (list: string[], setter: (v: string[]) => void, value: string) => {
    setter(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const handleAddCustomImprove = () => {
    const clean = customSkill.trim();
    if (!clean) return;
    if (!skillsToImprove.includes(clean)) {
      setSkillsToImprove([...skillsToImprove, clean]);
    }
    setCustomSkill('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onComplete({
      studying: studying.trim(),
      branch: branch.trim(),
      interests,
      currentSkills,
      interestedCareer: interestedCareer.trim(),
      careerGoals: careerGoals.trim(),
      skillsToImprove,
      completedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md">
      <div className="surface-card-gold rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-6 section-enter">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
              {t(language, 'survey.title')}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1 leading-relaxed">
              {t(language, 'survey.subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={onSkip}
            aria-label={t(language, 'survey.skip')}
            className="glass-option p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Language Selector inside Survey (Windows Glass Slider) */}
        <div className="glass-option rounded-2xl p-3 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--gold-accent)]">
            <Globe className="w-3.5 h-3.5" />
            <span>{t(language, 'auth.languageLabel')}</span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {SUPPORTED_LANGUAGES.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLanguage(opt.code)}
                className={`btn-tap px-3 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  language === opt.code
                    ? 'glass-option-active text-[var(--gold-accent)] font-semibold'
                    : 'glass-option text-[var(--text-secondary)]'
                }`}
              >
                {opt.nativeLabel}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Q1 & Q2 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5">
                {t(language, 'survey.q1')}
              </label>
              <input
                type="text"
                value={studying}
                onChange={(e) => setStudying(e.target.value)}
                placeholder={t(language, 'survey.q1Placeholder')}
                className="w-full h-10 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5">
                {t(language, 'survey.q2')}
              </label>
              <input
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                placeholder={t(language, 'survey.q2Placeholder')}
                className="w-full h-10 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>

          {/* Q3: Interests — Glass Options Slider */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-primary)] mb-2">
              {t(language, 'survey.q3')}
            </label>
            <div className="flex flex-wrap gap-2">
              {ALL_INTEREST_OPTIONS.map((item) => {
                const selected = interests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleItem(interests, setInterests, item)}
                    className={`btn-tap px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 ${
                      selected
                        ? 'glass-option-active text-[var(--gold-accent)]'
                        : 'glass-option text-[var(--text-secondary)]'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5" />}
                    <span>{item}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Q4: Current Skills — Glass Options */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-primary)] mb-2">
              {t(language, 'survey.q4')}
            </label>
            <div className="flex flex-wrap gap-2">
              {SKILL_SUGGESTIONS.map((sk) => {
                const selected = currentSkills.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggleItem(currentSkills, setCurrentSkills, sk)}
                    className={`btn-tap px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 ${
                      selected
                        ? 'glass-option-active text-[var(--gold-accent)]'
                        : 'glass-option text-[var(--text-secondary)]'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5" />}
                    <span>{sk}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Q5: Interested Career */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5">
              {t(language, 'survey.q5')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                value={
                  CAREER_PATHS.some((c) => c.title === interestedCareer)
                    ? interestedCareer
                    : 'custom'
                }
                onChange={(e) => {
                  if (e.target.value !== 'custom') setInterestedCareer(e.target.value);
                }}
                className="h-10 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)]"
              >
                <option value="custom">{t(language, 'survey.q5Custom')}</option>
                {CAREER_PATHS.map((c) => (
                  <option key={c.id} value={c.title}>
                    {c.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={interestedCareer}
                onChange={(e) => setInterestedCareer(e.target.value)}
                placeholder={t(language, 'survey.q5Placeholder')}
                className="h-10 px-3.5 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>

          {/* Q6: Career Goals */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5">
              {t(language, 'survey.q6')}
            </label>
            <textarea
              rows={2}
              value={careerGoals}
              onChange={(e) => setCareerGoals(e.target.value)}
              placeholder={t(language, 'survey.q6Placeholder')}
              className="w-full p-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] focus:border-[var(--gold-accent)] focus:outline-none text-sm text-[var(--text-primary)]"
            />
          </div>

          {/* Q7: Skills to Improve */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-primary)] mb-2">
              {t(language, 'survey.q7')}
            </label>
            <div className="flex flex-wrap gap-2 mb-2.5">
              {SKILL_SUGGESTIONS.map((sk) => {
                const selected = skillsToImprove.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggleItem(skillsToImprove, setSkillsToImprove, sk)}
                    className={`btn-tap px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer inline-flex items-center gap-1.5 ${
                      selected
                        ? 'glass-option-active text-[var(--gold-accent)]'
                        : 'glass-option text-[var(--text-secondary)]'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5" />}
                    <span>{sk}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomImprove();
                  }
                }}
                placeholder={t(language, 'survey.q7Placeholder')}
                className="flex-1 h-9 px-3 rounded-xl bg-[var(--bg-input)] border border-[var(--border-hairline)] text-xs text-[var(--text-primary)] focus:border-[var(--gold-accent)] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCustomImprove}
                className="btn-tap glass-option h-9 px-3 rounded-xl text-xs font-medium text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t(language, 'survey.add')}</span>
              </button>
            </div>
          </div>

          {/* Action Row */}
          <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onSkip}
              className="btn-tap glass-option px-4 py-2.5 rounded-xl text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {t(language, 'survey.skip')}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl gold-button text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{t(language, 'survey.continue')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
