// Outfits change the character's dress. `pattern: 'maze'` is the
// black & white geometric dress from Elizabeth's photo.
export const OUTFITS = [
  { id: 'maze', name: 'Maze Dress', desc: 'The dress from her photo.', pattern: 'maze', a: '#111111', b: '#f5f5f5', unlock: null },
  { id: 'sporty', name: 'Sporty Runner', desc: 'Built for speed.', pattern: 'stripe', a: '#ff4f8b', b: '#ffffff', unlock: { type: 'totalHearts', value: 250, label: 'Collect 250 hearts in total' } },
  { id: 'pink', name: 'Pink Romance', desc: 'Soft, sweet and pink.', pattern: 'solid', a: '#ff8fb8', b: '#ffd1e3', unlock: { type: 'chapterMissions', value: 1, label: 'Complete every Chapter 1 mission' } },
  { id: 'white', name: 'White Dress', desc: 'Elegant and timeless.', pattern: 'solid', a: '#fbf7f2', b: '#ffffff', unlock: { type: 'chapter', value: 2, label: 'Complete Chapter 2' } },
  { id: 'night', name: 'Starlight Gown', desc: 'For nights in Moonlight City.', pattern: 'stars', a: '#1b1f4a', b: '#ffe08a', unlock: { type: 'chapter', value: 3, label: 'Complete Chapter 3' } },
  { id: 'final', name: 'Queen of Hearts', desc: 'For the one who reached my heart.', pattern: 'hearts', a: '#c2185b', b: '#ffd54f', unlock: { type: 'chapter', value: 4, label: 'Complete Chapter 4' } },
]
