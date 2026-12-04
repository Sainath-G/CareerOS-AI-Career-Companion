import { CareerOSState, LiveFeedCategory, LiveFeedResponse } from '../types/career';
import { buildOfflineFeed } from './offlineFeed';
import { isLocalToken } from './authService';

export async function fetchLiveInternetFeed(params: {
  token: string;
  category: LiveFeedCategory;
  query?: string;
  state: CareerOSState;
}): Promise<LiveFeedResponse> {
  // Local demo sessions have no backend, so show the curated official-portal guide.
  if (isLocalToken(params.token)) {
    return buildOfflineFeed(params.category, params.query);
  }

  try {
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
    if (!response.ok || !Array.isArray(data.items) || data.items.length === 0) {
      return buildOfflineFeed(params.category, params.query);
    }

    return {
      category: (data.category as LiveFeedCategory) || params.category,
      query: typeof data.query === 'string' ? data.query : '',
      fetchedAt: typeof data.fetchedAt === 'string' ? data.fetchedAt : 'Just now',
      items: data.items,
      sources: Array.isArray(data.sources) ? data.sources : [],
    };
  } catch {
    return buildOfflineFeed(params.category, params.query);
  }
}
