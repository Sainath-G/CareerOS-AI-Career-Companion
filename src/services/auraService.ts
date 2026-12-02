import { AuraMessage, AuraSource, CareerOSState } from '../types/career';

export interface AuraChatResult {
  text: string;
  sources?: AuraSource[];
}

export async function askAuraAI(params: {
  token: string;
  message: string;
  history: AuraMessage[];
  state: CareerOSState;
  useWebSearch?: boolean;
}): Promise<AuraChatResult> {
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
      userContext: {
        studying: params.state.profile.level,
        branch: params.state.profile.branch,
        careerGoal: params.state.profile.careerGoal,
        skills: params.state.skills.map((s) => `${s.name} (${s.level}%)`),
        skillsToImprove: params.state.profile.skillsToImprove,
        interests: params.state.profile.interests,
      },
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      typeof data.error === 'string'
        ? data.error
        : 'Unable to reach AURA right now. Please try again.'
    );
  }

  return {
    text: String(data.text || ''),
    sources: Array.isArray(data.sources) ? data.sources : [],
  };
}
