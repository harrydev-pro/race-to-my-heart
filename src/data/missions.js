// Mission definitions. `stat` is read from the run summary
// (see game/engine.js summary()) and compared to `target`.
export const MISSIONS = [
  // Chapter 1 — Love Garden
  { id: 'c1_first_steps', chapter: 1, name: 'First Steps', desc: 'Complete the first running level.', difficulty: 'Easy', stat: 'finished', target: 1, reward: 20 },
  { id: 'c1_collect_heart', chapter: 1, name: 'Collect My Heart', desc: 'Collect 20 hearts in a single run.', difficulty: 'Easy', stat: 'hearts', target: 20, reward: 20 },
  { id: 'c1_rose_trail', chapter: 1, name: 'The Rose Trail', desc: 'Collect 5 roses.', difficulty: 'Medium', stat: 'roses', target: 5, reward: 30 },
  { id: 'c1_dont_stop', chapter: 1, name: "Don't Stop Running", desc: 'Reach the finish line without stumbling.', difficulty: 'Hard', stat: 'flawless', target: 1, reward: 50 },
  { id: 'c1_first_letter', chapter: 1, name: 'The First Letter', desc: 'Discover the hidden love letter.', difficulty: 'Medium', stat: 'letter', target: 1, reward: 30 },

  // Chapter 2 — Blossom Valley
  { id: 'c2_collector', chapter: 2, name: 'Heart Collector', desc: 'Collect 50 hearts in a single run.', difficulty: 'Easy', stat: 'hearts', target: 50, reward: 30 },
  { id: 'c2_bridge', chapter: 2, name: 'Bridge of Love', desc: 'Cross the heart bridge without falling in the water.', difficulty: 'Medium', stat: 'bridge', target: 1, reward: 40 },
  { id: 'c2_butterflies', chapter: 2, name: 'Follow the Butterflies', desc: 'Catch 8 butterflies along the butterfly route.', difficulty: 'Medium', stat: 'butterflies', target: 8, reward: 40 },
  { id: 'c2_gift', chapter: 2, name: 'The Gift Hunt', desc: 'Discover the hidden gift box.', difficulty: 'Medium', stat: 'gift', target: 1, reward: 30 },
  { id: 'c2_memory', chapter: 2, name: 'A Memory to Keep', desc: 'Find the Memory Heart.', difficulty: 'Easy', stat: 'memory', target: 1, reward: 30 },

  // Chapter 3 — Moonlight City
  { id: 'c3_midnight', chapter: 3, name: 'Midnight Runner', desc: 'Complete the night level.', difficulty: 'Medium', stat: 'finished', target: 1, reward: 40 },
  { id: 'c3_starry', chapter: 3, name: 'Starry Hearts', desc: 'Collect 75 hearts in a single run.', difficulty: 'Medium', stat: 'hearts', target: 75, reward: 40 },
  { id: 'c3_lost_letter', chapter: 3, name: 'The Lost Letter', desc: 'Find the hidden love letter.', difficulty: 'Medium', stat: 'letter', target: 1, reward: 40 },
  { id: 'c3_no_turning_back', chapter: 3, name: 'No Turning Back', desc: 'Finish the level with at most one stumble.', difficulty: 'Hard', stat: 'resilient', target: 1, reward: 60 },
  { id: 'c3_secret_garden', chapter: 3, name: 'The Secret Garden', desc: 'Discover the hidden secret garden gate.', difficulty: 'Hard', stat: 'secret', target: 1, reward: 50 },

  // Chapter 4 — Heart Kingdom
  { id: 'c4_final_run', chapter: 4, name: 'The Final Run', desc: 'Complete the final running challenge.', difficulty: 'Hard', stat: 'finished', target: 1, reward: 50 },
  { id: 'c4_all_hearts', chapter: 4, name: 'All the Hearts', desc: 'Collect 120 hearts in a single run.', difficulty: 'Hard', stat: 'hearts', target: 120, reward: 60 },
  { id: 'c4_last_rose', chapter: 4, name: 'The Last Rose', desc: 'Find the hidden last rose.', difficulty: 'Hard', stat: 'lastRose', target: 1, reward: 50 },
  { id: 'c4_final_memory', chapter: 4, name: 'The Final Memory', desc: 'Discover the final memory fragment.', difficulty: 'Medium', stat: 'memory', target: 1, reward: 50 },
  { id: 'c4_race', chapter: 4, name: 'Race to My Heart', desc: 'Catch the Giant Heart and reach the end.', difficulty: 'Hard', stat: 'heartWon', target: 1, reward: 100 },
]
