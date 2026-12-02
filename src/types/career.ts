export type SectionId =
  | 'home'
  | 'discover'
  | 'roadmap'
  | 'learn'
  | 'projects'
  | 'opportunities'
  | 'identity'
  | 'aura'
  | 'profile'
  | 'settings';

export type NavShortcutId = Exclude<SectionId, 'settings'> | 'settings';

export type ThemeMode = 'dark' | 'light';

export type LanguageCode = 'en' | 'hi' | 'te' | 'ta' | 'es' | 'fr' | 'de';

export type LiveFeedCategory =
  | 'All Live Programs'
  | 'Government Jobs'
  | 'Private Jobs'
  | 'Internships'
  | 'Scholarships'
  | 'Research & Fellowships'
  | 'Hackathons & Tech News';

export interface LiveFeedItem {
  id: string;
  title: string;
  category: string;
  sourceName: string;
  summary: string;
  details: string;
  statusNote: string;
  url?: string;
}

export interface LiveFeedResponse {
  category: LiveFeedCategory;
  query: string;
  fetchedAt: string;
  items: LiveFeedItem[];
  sources: AuraSource[];
}

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  contactNumber: string;
  isGuest: boolean;
  createdAt: string;
}

export interface CareerSurveyAnswers {
  studying: string;
  branch: string;
  interests: string[];
  currentSkills: string[];
  interestedCareer: string;
  careerGoals: string;
  skillsToImprove: string[];
  completedAt?: string;
}

export interface AuraSource {
  title: string;
  uri: string;
}

export interface AuraMessage {
  id: string;
  sender: 'aura' | 'user';
  text: string;
  timestamp: string;
  sources?: AuraSource[];
  suggestedAction?: {
    label: string;
    section: SectionId;
  };
}

export interface FeedComment {
  id: string;
  author: string;
  text: string;
  time: string;
}

export type FeedCategory =
  | 'Engineering & Tech'
  | 'Career News'
  | 'Hackathons'
  | 'Workshops'
  | 'Internships'
  | 'Scholarships'
  | 'Learning'
  | 'Student Projects'
  | 'Skill Updates';

export interface FeedPost {
  id: string;
  author: string;
  authorRole: string;
  time: string;
  category: FeedCategory;
  title: string;
  content: string;
  details: string;
  isSampleNotice?: boolean;
  likes: number;
  liked: boolean;
  saved: boolean;
  shares: number;
  comments: FeedComment[];
  targetSection?: SectionId;
  externalUrl?: string;
}

export interface CareerPath {
  id: string;
  title: string;
  domain: string;
  industry: string;
  icon: 'zap' | 'car' | 'cpu' | 'settings' | 'sun' | 'activity';
  baseMatch: number;
  tags: string[];
  avgSalary: string;
  demand: string;
  summary: string;
  jobRoles: string[];
  qualifications: string[];
  keySkills: string[];
  emergingTech: string[];
}

export type RoadmapLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface RoadmapMilestone {
  id: string;
  level: RoadmapLevel;
  title: string;
  subtitle: string;
  status: 'done' | 'in-progress' | 'locked';
  estimatedWeeks: number;
  details: string;
  skillsToLearn: string[];
  suggestedProject: string;
}

export interface WeeklyTask {
  id: string;
  week: number;
  title: string;
  completed: boolean;
}

export interface CourseModule {
  id: string;
  title: string;
  duration: string;
  completed: boolean;
}

export type LearnCategory =
  | 'Technical Skills'
  | 'Programming'
  | 'Electronics & Engineering'
  | 'Communication'
  | 'Aptitude'
  | 'Interview Prep'
  | 'Professional Development';

export interface Course {
  id: string;
  title: string;
  category: LearnCategory;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  skillBoost: string;
  theme: 'circuit' | 'wind' | 'python' | 'matlab' | 'ev' | 'embedded';
  description: string;
  modules: CourseModule[];
}

export interface SkillUpdateItem {
  id: string;
  skillName: string;
  headline: string;
  summary: string;
  emergingTech: string;
  recommendedResource: string;
  resourceUrl: string;
  nextStep: string;
  updatedLabel: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  status: 'Completed' | 'In Progress' | 'Planned';
  summary: string;
  techStack: string[];
  repoUrl?: string;
  demoUrl?: string;
  tasks: { id: string; label: string; done: boolean }[];
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialUrl?: string;
  achievementNote?: string;
}

export type OpportunityCategory =
  | 'Internships'
  | 'Jobs'
  | 'Hackathons'
  | 'Workshops'
  | 'Scholarships'
  | 'Competitions'
  | 'Training Programmes';

export interface Opportunity {
  id: string;
  title: string;
  organization: string;
  category: OpportunityCategory;
  deadline: string;
  eligibility: string;
  location: string;
  stipendOrPrize: string;
  matchScore: number;
  tags: string[];
  description: string;
  verificationStatus: 'Official Portal' | 'Sample Listing';
  applicationUrl?: string;
  saved: boolean;
  applied: boolean;
  logoColor: string;
  logoText: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  level: number; // 0 - 100
  status: 'completed' | 'pending';
}

export interface NotificationItem {
  id: string;
  type: 'skill' | 'learning' | 'deadline' | 'career' | 'application' | 'announcement';
  title: string;
  message: string;
  time: string;
  read: boolean;
  targetSection: SectionId;
}

export interface PrivacySettings {
  anonymousMode: boolean;
  hideContactInfo: boolean;
  hideRealName: boolean;
}

export interface NotificationPrefs {
  skillUpdates: boolean;
  learningRecommendations: boolean;
  deadlineReminders: boolean;
  careerRecommendations: boolean;
  applicationUpdates: boolean;
}

export interface IdentityData {
  headline: string;
  bio: string;
  elevatorPitch: string;
  resumeSummary: string;
  linkedinChecklist: { id: string; label: string; done: boolean }[];
  interviewConfidence: Record<string, 'confident' | 'practice'>;
}

export interface StudentProfile {
  alias: string;
  avatarDataUrl: string | null;
  contactEmail: string;
  contactPhone: string;
  level: string;
  currentQualification: string;
  yearSemester: string;
  branch: string;
  academicStatus: string;
  careerGoal: string;
  interests: string[];
  skillsToImprove: string[];
  preferredRoles: string[];
  workTypes: string[];
  resumeName: string | null;
  streakDays: number;
}

export interface CareerOSState {
  theme: ThemeMode;
  language: LanguageCode;
  profile: StudentProfile;
  privacy: PrivacySettings;
  notificationPrefs: NotificationPrefs;
  surveyCompleted: boolean;
  surveySkipped: boolean;
  surveyAnswers: CareerSurveyAnswers;
  bottomNavItems: SectionId[]; // Max 5 pinned items + fixed "More" slot; must include 'home' and 'aura'
  feedPosts: FeedPost[];
  skills: SkillItem[];
  milestones: RoadmapMilestone[];
  weeklyTasks: WeeklyTask[];
  currentWeek: number;
  focusTopic: string;
  focusProgress: number;
  courses: Course[];
  projects: ProjectItem[];
  certificates: CertificateItem[];
  opportunities: Opportunity[];
  identity: IdentityData;
  notifications: NotificationItem[];
  auraMessages: AuraMessage[];
  assessmentCompleted: boolean;
}
