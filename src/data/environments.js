// Look & lighting of each world.
export const ENVIRONMENTS = {
  'Love Garden': {
    sky: ['#8fd3ff', '#ffe1ec'], fog: '#ffe6ef', fogNear: 40, fogFar: 150,
    sun: '#fff1d6', sunI: 2.2, hemi: ['#fff6fb', '#7cc46a', 0.9], ambient: 0.25,
    grass: '#ffffff', path: 'pavers',
  },
  'Blossom Valley': {
    sky: ['#a9c8ff', '#ffd6e8'], fog: '#fbdcea', fogNear: 35, fogFar: 140,
    sun: '#ffe9f1', sunI: 2.0, hemi: ['#fff0f6', '#9ccc65', 0.95], ambient: 0.3,
    grass: '#d8f0c0', path: 'wood', petals: true,
  },
  'Moonlight City': {
    sky: ['#0a0f2c', '#3b2466'], fog: '#1d1540', fogNear: 30, fogFar: 130,
    sun: '#9fb4ff', sunI: 0.7, hemi: ['#6f7cff', '#1a1030', 0.45], ambient: 0.22,
    grass: '#3a3f55', path: 'asphalt', night: true,
  },
  'Heart Kingdom': {
    sky: ['#6a4c9c', '#ffb59e'], fog: '#f7b7b0', fogNear: 28, fogFar: 130,
    sun: '#ffd2a6', sunI: 1.9, hemi: ['#ffe0ef', '#c58fb0', 0.85], ambient: 0.3,
    grass: '#c8e6a0', path: 'marble', petals: true,
  },
}
