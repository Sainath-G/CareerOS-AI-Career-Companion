/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import {
  AuthUser,
  CareerOSState,
  CareerSurveyAnswers,
  CertificateItem,
  FeedCategory,
  IdentityData,
  LanguageCode,
  LiveFeedCategory,
  LiveFeedResponse,
  NotificationPrefs,
  PrivacySettings,
  ProjectItem,
  SectionId,
  StudentProfile,
  ThemeMode,
} from './types/career';
import {
  DEFAULT_BOTTOM_NAV,
  INITIAL_STATE,
  createFreshAccountState,
} from './data/initialData';
import { askAuraAI } from './services/auraService';
import { fetchLiveInternetFeed } from './services/feedService';
import {
  changeServerPassword,
  logoutAccount,
  updateServerAccount,
} from './services/authService';
import { AuthScreen } from './components/auth/AuthScreen';
import { CareerSurveyModal } from './components/onboarding/CareerSurveyModal';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { BottomNav } from './components/layout/BottomNav';
import { HomeSection } from './components/sections/HomeSection';
import { DiscoverSection } from './components/sections/DiscoverSection';
import { RoadmapSection } from './components/sections/RoadmapSection';
import { LearnSection } from './components/sections/LearnSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { OpportunitiesSection } from './components/sections/OpportunitiesSection';
import { IdentitySection } from './components/sections/IdentitySection';
import { AuraSection } from './components/sections/AuraSection';
import { ProfileSection } from './components/sections/ProfileSection';
import { SettingsSection } from './components/sections/SettingsSection';

const PREFS_KEY = 'careeros_prefs_v3';
const USER_STATE_PREFIX = 'careeros_user_v3_';

function loadPrefs(): { theme: ThemeMode; language: LanguageCode } {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (!raw) return { theme: 'dark', language: 'en' };
    const parsed = JSON.parse(raw) as Partial<{ theme: ThemeMode; language: LanguageCode }>;
    return {
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      language: parsed.language || 'en',
    };
  } catch {
    return { theme: 'dark', language: 'en' };
  }
}

function loadUserState(
  user: AuthUser,
  theme: ThemeMode,
  language: LanguageCode
): CareerOSState {
  const fresh = createFreshAccountState({
    theme,
    language,
    username: user.username,
    email: user.email,
    contactNumber: user.contactNumber,
    isGuest: user.isGuest,
  });
  if (user.isGuest) return fresh;

  try {
    const raw = window.localStorage.getItem(`${USER_STATE_PREFIX}${user.id}`);
    if (!raw) return fresh;
    const parsed = JSON.parse(raw) as Partial<CareerOSState>;
    const nav =
      Array.isArray(parsed.bottomNavItems) &&
      parsed.bottomNavItems.includes('home') &&
      parsed.bottomNavItems.includes('aura')
        ? parsed.bottomNavItems
        : DEFAULT_BOTTOM_NAV;

    return {
      ...fresh,
      ...parsed,
      theme,
      language,
      bottomNavItems: nav,
      profile: { ...fresh.profile, ...(parsed.profile || {}) },
      privacy: { ...fresh.privacy, ...(parsed.privacy || {}) },
      notificationPrefs: {
        ...fresh.notificationPrefs,
        ...(parsed.notificationPrefs || {}),
      },
      surveyAnswers: { ...fresh.surveyAnswers, ...(parsed.surveyAnswers || {}) },
      identity: { ...fresh.identity, ...(parsed.identity || {}) },
    };
  } catch {
    return fresh;
  }
}

export default function App() {
  const [state, setState] = useState<CareerOSState>(() => {
    const prefs = loadPrefs();
    return createFreshAccountState({ theme: prefs.theme, language: prefs.language });
  });
  // Session token & user kept strictly in React memory (never stored in localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);

  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [surveyModalOpen, setSurveyModalOpen] = useState(false);
  const [createPostOpen, setCreatePostOpen] = useState(false);

  // AURA chat runtime states
  const [auraTyping, setAuraTyping] = useState(false);
  const [auraError, setAuraError] = useState<string | null>(null);

  // Live Internet & Google-Connected Feed runtime states
  const [activeLiveCategory, setActiveLiveCategory] =
    useState<LiveFeedCategory>('All Live Programs');
  const [liveFeed, setLiveFeed] = useState<LiveFeedResponse | null>(null);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [initialLiveAttempted, setInitialLiveAttempted] = useState(false);

  // Sync Tailwind v4 `.dark` class with persisted theme preference
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Keep the page language in sync for screen readers and browser translation
  useEffect(() => {
    document.documentElement.lang = state.language;
  }, [state.language]);

  // Persist UI preferences globally and workspace progress per signed-in user
  useEffect(() => {
    try {
      window.localStorage.setItem(
        PREFS_KEY,
        JSON.stringify({ theme: state.theme, language: state.language })
      );
      if (authUser && !authUser.isGuest) {
        window.localStorage.setItem(`${USER_STATE_PREFIX}${authUser.id}`, JSON.stringify(state));
      }
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state, authUser]);

  // Derived real-time metrics across Roadmap, Learn, and Projects
  const metrics = useMemo(() => {
    const msDone = state.milestones.filter((m) => m.status === 'done').length;
    const msInProgress = state.milestones.filter((m) => m.status === 'in-progress').length;
    const roadmapPct =
      state.milestones.length > 0
        ? Math.round(((msDone + msInProgress * 0.5) / state.milestones.length) * 100)
        : 0;

    const totalMods = state.courses.reduce((acc, c) => acc + c.modules.length, 0);
    const doneMods = state.courses.reduce(
      (acc, c) => acc + c.modules.filter((m) => m.completed).length,
      0
    );
    const learningPct = totalMods > 0 ? Math.round((doneMods / totalMods) * 100) : 0;

    const totalProjectTasks = state.projects.reduce((acc, p) => acc + p.tasks.length, 0);
    const doneProjectTasks = state.projects.reduce(
      (acc, p) => acc + p.tasks.filter((t) => t.done).length,
      0
    );
    const projectsPct =
      totalProjectTasks > 0 ? Math.round((doneProjectTasks / totalProjectTasks) * 100) : 0;

    return { roadmapPct, learningPct, projectsPct };
  }, [state.milestones, state.courses, state.projects]);

  const handleAuthenticated = (token: string, user: AuthUser, isNewRegistration: boolean) => {
    setAuthToken(token);
    setAuthUser(user);

    // Brand-new accounts and guest sessions always start completely clean with zero pre-filled progress
    const nextState =
      isNewRegistration || user.isGuest
        ? createFreshAccountState({
            theme: state.theme,
            language: state.language,
            username: user.username,
            email: user.email,
            contactNumber: user.contactNumber,
            isGuest: user.isGuest,
          })
        : loadUserState(user, state.theme, state.language);

    setState(nextState);
    setLiveFeed(null);
    setLiveError(null);
    setInitialLiveAttempted(false);

    if (isNewRegistration || (!nextState.surveyCompleted && !nextState.surveySkipped)) {
      setSurveyModalOpen(true);
    }
  };

  const handleLogout = async () => {
    if (authToken) {
      await logoutAccount(authToken);
    }
    setAuthToken(null);
    setAuthUser(null);
    setActiveSection('home');
    setSurveyModalOpen(false);
    setLiveFeed(null);
    setLiveError(null);
    setInitialLiveAttempted(false);
  };

  const handleCompleteSurvey = (answers: CareerSurveyAnswers) => {
    setState((prev) => {
      const existingNames = new Set(prev.skills.map((s) => s.name.toLowerCase()));
      const newSkills = answers.currentSkills
        .filter((name) => !existingNames.has(name.toLowerCase()))
        .map((name, i) => ({
          id: `sk-srv-${Date.now()}-${i}`,
          name,
          category: 'Technical Skills',
          level: 70,
          status: 'pending' as const,
        }));

      return {
        ...prev,
        surveyCompleted: true,
        surveySkipped: false,
        surveyAnswers: answers,
        profile: {
          ...prev.profile,
          level: answers.studying,
          branch: answers.branch,
          interests: answers.interests,
          careerGoal: answers.interestedCareer,
          skillsToImprove: answers.skillsToImprove,
        },
        skills: [...prev.skills, ...newSkills],
      };
    });
    setSurveyModalOpen(false);
  };

  const handleSkipSurvey = () => {
    setState((prev) => ({ ...prev, surveySkipped: true }));
    setSurveyModalOpen(false);
  };

  const handleNavigate = (section: SectionId) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenCreatePost = () => {
    setActiveSection('home');
    setCreatePostOpen(true);
  };

  // Live Internet Feed handler (Direct Live Internet Engine)
  const handleFetchLiveFeed = async (
    category: LiveFeedCategory,
    query?: string,
    overrideLanguage?: LanguageCode
  ) => {
    if (!authToken) return;
    setActiveLiveCategory(category);
    setLiveError(null);
    setLiveLoading(true);
    try {
      const effectiveState = overrideLanguage
        ? { ...state, language: overrideLanguage }
        : state;
      const result = await fetchLiveInternetFeed({
        token: authToken,
        category,
        query: query || '',
        state: effectiveState,
      });
      setLiveFeed(result);
    } catch (err) {
      setLiveError(
        err instanceof Error
          ? err.message
          : 'Unable to fetch live internet updates right now. Please try again.'
      );
    } finally {
      setLiveLoading(false);
    }
  };

  const handleReloadCommunityPosts = () => {
    if (!authUser || authUser.isGuest) return;
    try {
      const raw = window.localStorage.getItem(`${USER_STATE_PREFIX}${authUser.id}`);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<CareerOSState>;
      if (Array.isArray(parsed.feedPosts)) {
        setState((prev) => ({ ...prev, feedPosts: parsed.feedPosts! }));
      }
    } catch {
      // Keep current posts if local storage cannot be parsed
    }
  };

  // Trigger one automatic live feed fetch on first entry into Home after sign-in
  useEffect(() => {
    if (authToken && activeSection === 'home' && !initialLiveAttempted && !liveFeed && !liveLoading) {
      setInitialLiveAttempted(true);
      void handleFetchLiveFeed(activeLiveCategory, '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authToken, activeSection, initialLiveAttempted]);

  // AURA real Gemini chat handler
  const handleSendAuraMessage = async (prompt: string, useWebSearch?: boolean) => {
    if (!authToken) return;
    setAuraError(null);
    const timeLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = {
      id: `u-${Date.now()}`,
      sender: 'user' as const,
      text: prompt,
      timestamp: timeLabel,
    };

    const nextHistory = [...state.auraMessages, userMsg];
    setState((prev) => ({
      ...prev,
      auraMessages: nextHistory,
    }));
    setAuraTyping(true);

    try {
      const result = await askAuraAI({
        token: authToken,
        message: prompt,
        history: state.auraMessages,
        state,
        useWebSearch,
      });

      setState((prev) => ({
        ...prev,
        auraMessages: [
          ...prev.auraMessages,
          {
            id: `a-${Date.now()}`,
            sender: 'aura',
            text: result.text,
            sources: result.sources,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ],
      }));
    } catch (err) {
      setAuraError(
        err instanceof Error
          ? err.message
          : 'AURA could not respond right now. Please try again.'
      );
    } finally {
      setAuraTyping(false);
    }
  };

  const handleAskAuraAboutItem = (prompt: string) => {
    handleNavigate('aura');
    void handleSendAuraMessage(prompt, true);
  };

  const handleClearAuraChat = () => {
    setAuraError(null);
    setState((prev) => ({
      ...prev,
      auraMessages: [INITIAL_STATE.auraMessages[0]],
    }));
  };

  // Feed Handlers
  const handleCreatePost = (post: {
    title: string;
    category: FeedCategory;
    content: string;
    details: string;
  }) => {
    const authorName = state.privacy.anonymousMode ? 'Anonymous Student' : state.profile.alias;
    setState((prev) => ({
      ...prev,
      feedPosts: [
        {
          id: `fp-${Date.now()}`,
          author: authorName,
          authorRole: prev.profile.branch,
          time: 'Just now',
          category: post.category,
          title: post.title,
          content: post.content,
          details: post.details,
          likes: 1,
          liked: true,
          saved: false,
          shares: 0,
          comments: [],
        },
        ...prev.feedPosts,
      ],
    }));
  };

  const handleToggleLike = (postId: string) => {
    setState((prev) => ({
      ...prev,
      feedPosts: prev.feedPosts.map((p) =>
        p.id === postId
          ? { ...p, liked: !p.liked, likes: p.liked ? Math.max(0, p.likes - 1) : p.likes + 1 }
          : p
      ),
    }));
  };

  const handleToggleSavePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      feedPosts: prev.feedPosts.map((p) => (p.id === postId ? { ...p, saved: !p.saved } : p)),
    }));
  };

  const handleSharePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      feedPosts: prev.feedPosts.map((p) =>
        p.id === postId ? { ...p, shares: p.shares + 1 } : p
      ),
    }));
  };

  const handleAddComment = (postId: string, text: string) => {
    const author = state.privacy.anonymousMode ? 'Anonymous Student' : state.profile.alias;
    setState((prev) => ({
      ...prev,
      feedPosts: prev.feedPosts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                { id: `cm-${Date.now()}`, author, text, time: 'Just now' },
              ],
            }
          : p
      ),
    }));
  };

  // Notifications
  const handleMarkNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const handleMarkAllRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  // Discover / Roadmap / Learn / Projects / Opportunities / Identity / Profile / Settings
  const handleToggleInterest = (interest: string) => {
    setState((prev) => {
      const exists = prev.profile.interests.includes(interest);
      const next = exists
        ? prev.profile.interests.filter((i) => i !== interest)
        : [...prev.profile.interests, interest];
      return {
        ...prev,
        profile: { ...prev.profile, interests: next.length > 0 ? next : [interest] },
      };
    });
  };

  const handleAddInterest = (interest: string) => {
    setState((prev) => {
      if (prev.profile.interests.some((i) => i.toLowerCase() === interest.toLowerCase())) {
        return prev;
      }
      return {
        ...prev,
        profile: { ...prev.profile, interests: [...prev.profile.interests, interest] },
      };
    });
  };

  const handleSetCareerGoal = (goal: string) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, careerGoal: goal } }));
  };

  const handleCycleMilestone = (id: string) => {
    setState((prev) => ({
      ...prev,
      milestones: prev.milestones.map((m) => {
        if (m.id !== id) return m;
        const nextStatus =
          m.status === 'locked' ? 'in-progress' : m.status === 'in-progress' ? 'done' : 'locked';
        return { ...m, status: nextStatus };
      }),
    }));
  };

  const handleToggleWeeklyTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      weeklyTasks: prev.weeklyTasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    }));
  };

  const handleAddWeeklyTask = (week: number, title: string) => {
    setState((prev) => ({
      ...prev,
      weeklyTasks: [
        ...prev.weeklyTasks,
        { id: `wt-${Date.now()}`, week, title, completed: false },
      ],
    }));
  };

  const handleToggleCourseModule = (courseId: string, moduleId: string) => {
    setState((prev) => {
      let boostedSkill: string | null = null;
      let delta = 0;

      const updatedCourses = prev.courses.map((course) => {
        if (course.id !== courseId) return course;
        const updatedModules = course.modules.map((mod) => {
          if (mod.id !== moduleId) return mod;
          boostedSkill = course.skillBoost;
          delta = mod.completed ? -3 : 3;
          return { ...mod, completed: !mod.completed };
        });
        return { ...course, modules: updatedModules };
      });

      const updatedSkills = boostedSkill
        ? prev.skills.map((sk) =>
            sk.name.toLowerCase() === boostedSkill!.toLowerCase()
              ? { ...sk, level: Math.max(10, Math.min(100, sk.level + delta)) }
              : sk
          )
        : prev.skills;

      return { ...prev, courses: updatedCourses, skills: updatedSkills };
    });
  };

  const handleToggleSkillStatus = (skillId: string) => {
    setState((prev) => ({
      ...prev,
      skills: prev.skills.map((s) =>
        s.id === skillId
          ? { ...s, status: s.status === 'completed' ? 'pending' : 'completed' }
          : s
      ),
    }));
  };

  const handleToggleProjectTask = (projectId: string, taskId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const nextTasks = p.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t));
        const allDone = nextTasks.length > 0 && nextTasks.every((t) => t.done);
        const anyDone = nextTasks.some((t) => t.done);
        const nextStatus = allDone ? 'Completed' : anyDone ? 'In Progress' : 'Planned';
        return { ...p, tasks: nextTasks, status: nextStatus };
      }),
    }));
  };

  const handleCycleProjectStatus = (projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const nextStatus: ProjectItem['status'] =
          p.status === 'Planned'
            ? 'In Progress'
            : p.status === 'In Progress'
            ? 'Completed'
            : 'Planned';
        return { ...p, status: nextStatus };
      }),
    }));
  };

  const handleAddProject = (project: Omit<ProjectItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      projects: [{ ...project, id: `prj-${Date.now()}` }, ...prev.projects],
    }));
  };

  const handleDeleteProject = (projectId: string) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== projectId),
    }));
  };

  const handleAddCertificate = (cert: Omit<CertificateItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      certificates: [{ ...cert, id: `cert-${Date.now()}` }, ...prev.certificates],
    }));
  };

  const handleDeleteCertificate = (certId: string) => {
    setState((prev) => ({
      ...prev,
      certificates: prev.certificates.filter((c) => c.id !== certId),
    }));
  };

  const handleToggleOpportunitySave = (id: string) => {
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) =>
        o.id === id ? { ...o, saved: !o.saved } : o
      ),
    }));
  };

  const handleToggleOpportunityApply = (id: string) => {
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) =>
        o.id === id ? { ...o, applied: !o.applied } : o
      ),
    }));
  };

  const handleUpdateIdentity = (patch: Partial<IdentityData>) => {
    setState((prev) => ({ ...prev, identity: { ...prev.identity, ...patch } }));
  };

  const handleToggleLinkedInItem = (id: string) => {
    setState((prev) => ({
      ...prev,
      identity: {
        ...prev.identity,
        linkedinChecklist: prev.identity.linkedinChecklist.map((item) =>
          item.id === id ? { ...item, done: !item.done } : item
        ),
      },
    }));
  };

  const handleSetInterviewConfidence = (qId: string, level: 'confident' | 'practice') => {
    setState((prev) => ({
      ...prev,
      identity: {
        ...prev.identity,
        interviewConfidence: { ...prev.identity.interviewConfidence, [qId]: level },
      },
    }));
  };

  const handleUpdateProfile = (patch: Partial<StudentProfile>) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  };

  const handleUpdatePrivacy = (patch: Partial<PrivacySettings>) => {
    setState((prev) => ({ ...prev, privacy: { ...prev.privacy, ...patch } }));
  };

  const handleUpdateNotificationPrefs = (patch: Partial<NotificationPrefs>) => {
    setState((prev) => ({
      ...prev,
      notificationPrefs: { ...prev.notificationPrefs, ...patch },
    }));
  };

  const handleSetTheme = (theme: ThemeMode) => {
    setState((prev) => ({ ...prev, theme }));
  };

  const handleSetLanguage = (language: LanguageCode) => {
    setState((prev) => ({ ...prev, language }));
    if (authToken) {
      void handleFetchLiveFeed(activeLiveCategory, '', language);
    }
  };

  const handleUpdateBottomNav = (items: SectionId[]) => {
    const ensured = Array.from(new Set(items));
    if (!ensured.includes('home')) ensured.unshift('home');
    if (!ensured.includes('aura')) ensured.push('aura');
    setState((prev) => ({ ...prev, bottomNavItems: ensured.slice(0, 5) }));
  };

  const handleUpdateSkillLevel = (skillId: string, level: number) => {
    setState((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.id === skillId ? { ...s, level } : s)),
    }));
  };

  const handleAddSkill = (name: string, category: string) => {
    setState((prev) => ({
      ...prev,
      skills: [
        ...prev.skills,
        { id: `sk-${Date.now()}`, name, category, level: 55, status: 'pending' },
      ],
    }));
  };

  const handleUpdateAccount = async (payload: {
    username: string;
    email: string;
    contactNumber: string;
  }) => {
    if (authToken) {
      const res = await updateServerAccount(authToken, payload);
      setAuthUser(res.user);
    }
    handleUpdateProfile({
      alias: payload.username || state.profile.alias,
      contactEmail: payload.email,
      contactPhone: payload.contactNumber,
    });
  };

  const handleChangePassword = async (currentPassword: string, newPassword: string) => {
    if (!authToken) throw new Error('Please sign in first.');
    const res = await changeServerPassword(authToken, { currentPassword, newPassword });
    return res.message;
  };

  const handleExportData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'careeros-progress.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetProgress = () => {
    if (authUser && !authUser.isGuest) {
      window.localStorage.removeItem(`${USER_STATE_PREFIX}${authUser.id}`);
    }
    setState(
      createFreshAccountState({
        theme: state.theme,
        language: state.language,
        username: authUser?.username,
        email: authUser?.email,
        contactNumber: authUser?.contactNumber,
        isGuest: authUser?.isGuest,
      })
    );
  };

  // Authentication Gate
  if (!authToken) {
    return (
      <AuthScreen
        theme={state.theme}
        language={state.language}
        onToggleTheme={() => handleSetTheme(state.theme === 'dark' ? 'light' : 'dark')}
        onChangeLanguage={handleSetLanguage}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[var(--bg-canvas)] text-[var(--text-primary)] flex">
      {/* Desktop Sidebar & Mobile Drawer */}
      <Sidebar
        activeSection={activeSection}
        language={state.language}
        onSelectSection={handleNavigate}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        <TopBar
          activeSection={activeSection}
          state={state}
          onNavigate={handleNavigate}
          onChangeLanguage={handleSetLanguage}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenCreatePost={handleOpenCreatePost}
          onMarkNotificationRead={handleMarkNotificationRead}
          onMarkAllRead={handleMarkAllRead}
        />

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 pb-24">
          <div className="max-w-6xl mx-auto min-w-0">
            {activeSection === 'home' && (
              <HomeSection
                state={state}
                metrics={metrics}
                liveFeed={liveFeed}
                liveLoading={liveLoading}
                liveError={liveError}
                activeLiveCategory={activeLiveCategory}
                onFetchLiveFeed={handleFetchLiveFeed}
                onReloadCommunityPosts={handleReloadCommunityPosts}
                onAskAuraAboutItem={handleAskAuraAboutItem}
                createPostOpen={createPostOpen}
                onCloseCreatePost={() => setCreatePostOpen(false)}
                onOpenCreatePost={() => setCreatePostOpen(true)}
                onCreatePost={handleCreatePost}
                onToggleLike={handleToggleLike}
                onToggleSavePost={handleToggleSavePost}
                onSharePost={handleSharePost}
                onAddComment={handleAddComment}
                onNavigate={handleNavigate}
              />
            )}

            {activeSection === 'discover' && (
              <DiscoverSection
                state={state}
                onToggleInterest={handleToggleInterest}
                onAddInterest={handleAddInterest}
                onSetCareerGoal={handleSetCareerGoal}
                onCompleteAssessment={() =>
                  setState((prev) => ({ ...prev, assessmentCompleted: true }))
                }
                onNavigate={handleNavigate}
              />
            )}

            {activeSection === 'roadmap' && (
              <RoadmapSection
                state={state}
                roadmapPct={metrics.roadmapPct}
                onUpdateGoal={handleSetCareerGoal}
                onCycleMilestone={handleCycleMilestone}
                onToggleWeeklyTask={handleToggleWeeklyTask}
                onChangeWeek={(week) => setState((prev) => ({ ...prev, currentWeek: week }))}
                onAddWeeklyTask={handleAddWeeklyTask}
                onUpdateFocusProgress={(val) =>
                  setState((prev) => ({ ...prev, focusProgress: val }))
                }
              />
            )}

            {activeSection === 'learn' && (
              <LearnSection
                state={state}
                learningPct={metrics.learningPct}
                onToggleModule={handleToggleCourseModule}
                onToggleSkillStatus={handleToggleSkillStatus}
              />
            )}

            {activeSection === 'projects' && (
              <ProjectsSection
                state={state}
                projectsPct={metrics.projectsPct}
                onToggleProjectTask={handleToggleProjectTask}
                onCycleProjectStatus={handleCycleProjectStatus}
                onAddProject={handleAddProject}
                onDeleteProject={handleDeleteProject}
                onAddCertificate={handleAddCertificate}
                onDeleteCertificate={handleDeleteCertificate}
              />
            )}

            {activeSection === 'opportunities' && (
              <OpportunitiesSection
                state={state}
                onToggleSave={handleToggleOpportunitySave}
                onToggleApply={handleToggleOpportunityApply}
                onNavigate={handleNavigate}
                onReloadLive={() => {
                  handleNavigate('home');
                  void handleFetchLiveFeed('All Live Programs', '');
                }}
              />
            )}

            {activeSection === 'identity' && (
              <IdentitySection
                state={state}
                onUpdateIdentity={handleUpdateIdentity}
                onToggleLinkedInItem={handleToggleLinkedInItem}
                onSetInterviewConfidence={handleSetInterviewConfidence}
                onNavigate={handleNavigate}
                onAskAura={handleSendAuraMessage}
              />
            )}

            {activeSection === 'aura' && (
              <AuraSection
                messages={state.auraMessages}
                isTyping={auraTyping}
                error={auraError}
                language={state.language}
                careerGoal={state.profile.careerGoal}
                onSendMessage={handleSendAuraMessage}
                onClearChat={handleClearAuraChat}
                onNavigate={handleNavigate}
              />
            )}

            {activeSection === 'profile' && (
              <ProfileSection
                state={state}
                metrics={metrics}
                onUpdateProfile={handleUpdateProfile}
                onUpdatePrivacy={handleUpdatePrivacy}
                onUpdateSkillLevel={handleUpdateSkillLevel}
                onAddSkill={handleAddSkill}
                onOpenCareerSurvey={() => setSurveyModalOpen(true)}
                onExportData={handleExportData}
                onNavigate={handleNavigate}
              />
            )}

            {activeSection === 'settings' && (
              <SettingsSection
                state={state}
                authUser={authUser}
                onSetTheme={handleSetTheme}
                onSetLanguage={handleSetLanguage}
                onUpdatePrivacy={handleUpdatePrivacy}
                onUpdateNotificationPrefs={handleUpdateNotificationPrefs}
                onUpdateBottomNav={handleUpdateBottomNav}
                onOpenCareerSurvey={() => setSurveyModalOpen(true)}
                onUpdateAccount={handleUpdateAccount}
                onChangePassword={handleChangePassword}
                onExportData={handleExportData}
                onResetProgress={handleResetProgress}
                onLogout={handleLogout}
              />
            )}
          </div>
        </main>
      </div>

      {/* Fixed Bottom Navigation Bar */}
      <BottomNav
        activeSection={activeSection}
        language={state.language}
        pinnedItems={state.bottomNavItems}
        onSelectSection={handleNavigate}
      />

      {/* Optional Initial Career Survey Modal */}
      <CareerSurveyModal
        open={surveyModalOpen}
        language={state.language}
        onChangeLanguage={handleSetLanguage}
        initialAnswers={state.surveyAnswers}
        onComplete={handleCompleteSurvey}
        onSkip={handleSkipSurvey}
      />
    </div>
  );
}
