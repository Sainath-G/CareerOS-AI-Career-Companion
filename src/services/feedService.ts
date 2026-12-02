import { CareerOSState, LiveFeedCategory, LiveFeedResponse } from '../types/career';

export async function fetchLiveInternetFeed(params: {
  token: string;
  category: LiveFeedCategory;
  query?: string;
  state: CareerOSState;
}): Promise<LiveFeedResponse> {
  const response = await fetch('/api/feed/live', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${params.token}`,
    },
    body: JSON.stringify({
      category: params.category,
      query: params.query || '',
      language: params.state.language,
      userContext: {
        branch: params.state.profile.branch,
        careerGoal: params.state.profile.careerGoal,
        interests: params.state.profile.interests,
      },
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      typeof data.error === 'string'
        ? data.error
        : 'Unable to fetch live internet updates right now. Please retry.'
    );
  }

  return {
    category: (data.category as LiveFeedCategory) || params.category,
    query: typeof data.query === 'string' ? data.query : '',
    fetchedAt: typeof data.fetchedAt === 'string' ? data.fetchedAt : 'Just now',
    items: Array.isArray(data.items) ? data.items : [],
    sources: Array.isArray(data.sources) ? data.sources : [],
  };
}
