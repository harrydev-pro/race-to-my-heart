import { MISSIONS } from '../data/missions'

export function missionsForChapter(ch) {
  return MISSIONS.filter((m) => m.chapter === ch)
}

export function missionState(save, m) {
  return save.missions[m.id] || { progress: 0, done: false }
}

export function chapterMissionsDone(save, ch) {
  return missionsForChapter(ch).every((m) => missionState(save, m).done)
}

// Applies a story run to mission progress. Returns newly completed missions.
export function applyRunToMissions(save, sum) {
  const newly = []
  for (const m of missionsForChapter(sum.chapter)) {
    const st = { ...missionState(save, m) }
    const value = Number(sum[m.stat] || 0)
    st.progress = Math.min(m.target, Math.max(st.progress, value))
    if (!st.done && st.progress >= m.target) {
      st.done = true
      st.doneAt = new Date().toISOString()
      save.totalHearts += m.reward
      newly.push(m)
    }
    save.missions[m.id] = st
  }
  return newly
}
