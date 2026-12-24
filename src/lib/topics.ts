/** Each topic is a dye: the colour its thread takes, and a stitch colour that stands out on it. */
export const TOPICS = {
  safety: { label: 'AI safety', dye: '#C3323C', stitch: '#FFD23F' },
  ai: { label: 'AI models and agents', dye: '#3348BD', stitch: '#FF8A3D' },
  risk: { label: 'Risk', dye: '#14785C', stitch: '#FFB9CB' },
  music: { label: 'Music', dye: '#D99400', stitch: '#1C2A78' },
  building: { label: 'Building things', dye: '#87387E', stitch: '#86E8C8' },
} as const;
export type Topic = keyof typeof TOPICS;
export const TOPIC_IDS = Object.keys(TOPICS) as [Topic, ...Topic[]];
