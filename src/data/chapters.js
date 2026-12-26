// Story chapters. Each chapter is a level in its own world with its
// own story, specials (special collectibles/events placed at chunk
// numbers — 1 chunk = 30 m) and rewards. The final ending unlocks
// once every chapter has been completed.
export const CHAPTERS = [
  {
    id: 1,
    title: 'The Beginning of Us',
    environment: 'Love Garden',
    playable: true,
    length: 900,
    speed: [11, 15],
    difficulty: 0,
    intro: [
      'A mysterious envelope appears, sealed with a tiny red heart.',
      'Inside, only one line is written:',
      '“Someone has left a trail of hearts for you. Are you curious enough to follow it?”',
    ],
    endingLetter: 'Every journey has a beginning. I am happy that yours brought you here.',
    specials: {
      roses: [3, 6, 10, 14, 19],
      memory: 8,
      letter: 12,
      gift: 16,
      powers: { 5: 'magnet', 9: 'shield', 13: 'multi', 17: 'dash', 21: 'shield', 25: 'magnet' },
    },
    unlocks: { memory: 'mem_first_photo', letter: 'mem_hidden_letter', gift: 'gift_teddy', roses: 'gift_roses' },
    rewards: { hearts: 100, memory: 'mem_first_letter', unlockLabel: 'Blossom Valley' },
    colors: { from: '#ffb3c7', to: '#ffe3b3' },
  },
  {
    id: 2,
    title: 'Closer to You',
    environment: 'Blossom Valley',
    playable: true,
    length: 1020,
    speed: [12, 16],
    difficulty: 3,
    intro: [
      'The trail of hearts doesn’t end in the garden.',
      'It winds into a valley where cherry blossoms fall like pink snow, over bridges and past waterfalls.',
      '“The hearts are leading you somewhere special. Keep going — you’re getting closer.”',
    ],
    endingLetter: 'Distance means nothing when someone has a special place in your heart.',
    specials: {
      butterflies: 6, // butterfly route starts at this chunk
      bridge: [12, 15], // heart bridge challenge chunks
      gift: 19,
      memory: 23,
      heartPath: 27, // heart-shaped pathway event
      powers: { 4: 'magnet', 10: 'shield', 17: 'multi', 21: 'dash', 26: 'shield', 30: 'magnet' },
    },
    unlocks: { memory: 'mem_c2_memory', gift: 'gift_card' },
    rewards: { hearts: 150, memory: 'mem_c2_letter', outfit: 'white', unlockLabel: 'Moonlight City' },
    colors: { from: '#f8bbd0', to: '#e1bee7' },
  },
  {
    id: 3,
    title: 'Under the Stars',
    environment: 'Moonlight City',
    playable: true,
    length: 1140,
    speed: [13, 18],
    difficulty: 8,
    intro: [
      'Night falls. The valley opens onto a city glowing with a thousand lights.',
      'Stars fill the sky, and the billboards seem to be speaking to you.',
      '“A special heart is waiting far ahead. Run through the city lights to reach it.”',
    ],
    endingLetter: 'If I could make one wish, it would be to create a thousand beautiful memories with you.',
    specials: {
      letter: 9,
      secret: 15,
      chase: [24, 33], // giant heart chase: appears at 24, catchable from 33
      memory: 19,
      gift: 28,
      powers: { 4: 'shield', 8: 'magnet', 13: 'multi', 18: 'shield', 22: 'dash', 27: 'magnet', 31: 'shield' },
    },
    unlocks: { letter: 'mem_c3_lost_letter', secret: 'mem_c3_secret', memory: 'mem_c3_memory', gift: 'gift_jewel' },
    rewards: { hearts: 200, memory: 'mem_c3_letter', outfit: 'night', animation: 'dance', unlockLabel: 'Heart Kingdom' },
    colors: { from: '#3949ab', to: '#8e24aa' },
  },
  {
    id: 4,
    title: 'Forever Begins',
    environment: 'Heart Kingdom',
    playable: true,
    length: 1260,
    speed: [13.5, 19],
    difficulty: 12,
    intro: [
      'At the end of the city, a golden road rises into the clouds.',
      'Beyond it lies a kingdom of castles, waterfalls and glowing heart-shaped paths.',
      '“This is the final test of your journey. Every heart you collect brings you closer to mine.”',
    ],
    endingLetter: 'You made it to the end of the journey. But this is not the end — it is where forever begins.',
    specials: {
      memory: 12,
      lastRose: 21,
      gift: 16,
      chase: [30, 39],
      bridge: [25, 27],
      powers: { 4: 'magnet', 8: 'shield', 14: 'multi', 19: 'shield', 23: 'dash', 29: 'magnet', 34: 'shield', 37: 'multi' },
    },
    unlocks: { memory: 'mem_c4_memory', lastRose: 'mem_c4_rose', gift: 'gift_surprise' },
    rewards: { hearts: 300, memory: 'mem_c4_letter', outfit: 'final', unlockLabel: 'The final surprise' },
    colors: { from: '#e91e63', to: '#ffb300' },
  },
]
