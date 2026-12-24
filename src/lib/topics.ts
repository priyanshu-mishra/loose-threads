/** What the posts are about. The first topic of a post is its main one. */
export const TOPICS = {
  safety: { label: 'AI safety' },
  ai: { label: 'AI models and agents' },
  risk: { label: 'Risk' },
  music: { label: 'Music' },
  building: { label: 'Building things' },
} as const;
export type Topic = keyof typeof TOPICS;
export const TOPIC_IDS = Object.keys(TOPICS) as [Topic, ...Topic[]];
