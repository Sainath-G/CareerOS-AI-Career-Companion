import { AuraMessage, AuraSource, CareerOSState } from '../types/career';
import { offlineAuraReply } from './offlineAura';
import { isLocalToken } from './authService';

export interface AuraChatResult {
  text: string;
  sources?: AuraSource[];
  offline?: boolean;
}

export async function askAuraAI(params: {
  token: string;
  message: string;
  history: AuraMessage[];
  state: CareerOSState;
  useWebSearch?: boolean;
}): Promise<AuraChatResult> {
  const userContext = {
    studying: params.state.profile.level,
    branch: params.state.profile.branch,
    careerGoal: params.state.profile.careerGoal,
    skills: params.state.skills.map((s) => `${s.name} (${s.level}%)`),
    skillsToImprove: params.state.profile.skillsToImprove,
    interests: params.state.profile.interests,
  };

  const offline = (): AuraChatResult => ({
    text: offlineAuraReply(params.message, userContext, params.state.language),
    sources: [],
    offline: true,
  });

  // Local demo sessions (static hosting) have no backend to talk to.
  if (isLocalToken(params.token)) {
    return offline();
  }

  try {
    const response = await fetch('/api/aura/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${params.token}`,
      },
      body: JSON.stringify({
        message: params.message,
        language: params.state.language,
        useWebSearch: Boolean(params.useWebSearch),
        history: params.history.slice(-10).map((m) => ({
          role: m.sender === 'user' ? 'user' : 'model',
          text: m.text,
        })),
        userContext,
      }),
    });

    const data = await response.json().catch(() => ({}));
    // Any failure (no backend, missing key, quota, server error) falls back to the offline guide,
    // so the demo never shows a dead end.
    if (!response.ok || typeof data.text !== 'string' || !data.text.trim()) {
      return offline();
    }

    return {
      text: String(data.text),
      sources: Array.isArray(data.sources) ? data.sources : [],
    };
  } catch {
    return offline();
  }
}
