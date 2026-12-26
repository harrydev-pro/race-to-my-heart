import { CHAPTERS } from '../data/chapters'
import { OUTFITS } from '../data/outfits'
import { MISSIONS } from '../data/missions'
import { chapterMissionsDone, applyRunToMissions, missionState } from './missionManager'

const now = () => new Date().toISOString()

function unlock(save, bucket, id, out) {
  if (id && !save[bucket][id]) {
    save[bucket][id] = now()
    out.push({ bucket, id })
  }
}

// The final ending unlocks once the whole story has been completed.
export function endingUnlocked(save) {
  return CHAPTERS.filter((c) => c.playable).every((c) => save.chaptersCompleted[c.id])
}

export function chapterUnlocked(save, id) {
  return id === 1 || !!save.chaptersCompleted[id - 1]
}

export function animationUnlocked(save, name) {
  return CHAPTERS.some((c) => c.rewards.animation === name && save.chaptersCompleted[c.id])
}

export function outfitUnlocked(save, outfit) {
  const u = outfit.unlock
  if (!u) return true
  if (u.type === 'totalHearts') return save.totalHearts >= u.value
  if (u.type === 'chapterMissions') return chapterMissionsDone(save, u.value)
  if (u.type === 'chapter') return !!save.chaptersCompleted[u.value]
  return false
}

// Applies everything a finished/failed run earns. Mutates `save`.
export function processRun(save, sum) {
  const unlocked = []
  let newMissions = []
  let chapterJustCompleted = null
  const endingBefore = endingUnlocked(save)
  const outfitsBefore = OUTFITS.filter((o) => outfitUnlocked(save, o)).map((o) => o.id)

  save.totalHearts += sum.hearts

  if (sum.mode === 'story') {
    const ch = CHAPTERS.find((c) => c.id === sum.chapter)
    newMissions = applyRunToMissions(save, sum)
    const u = ch.unlocks || {}
    if (sum.memory) unlock(save, 'memories', u.memory, unlocked)
    if (sum.letter) unlock(save, 'memories', u.letter, unlocked)
    if (sum.secret) unlock(save, 'memories', u.secret, unlocked)
    if (sum.lastRose) unlock(save, 'memories', u.lastRose, unlocked)
    if (sum.gift) unlock(save, 'gifts', u.gift, unlocked)
    if (sum.roses >= 5) unlock(save, 'gifts', u.roses, unlocked)
    if (sum.finished && !save.chaptersCompleted[sum.chapter]) {
      save.chaptersCompleted[sum.chapter] = now()
      save.totalHearts += ch.rewards.hearts
      unlock(save, 'memories', ch.rewards.memory, unlocked)
      chapterJustCompleted = ch
    }
    if (sum.flawless) unlock(save, 'achievements', 'ach_flawless', unlocked)
    for (const c of CHAPTERS) if (save.chaptersCompleted[c.id]) unlock(save, 'achievements', `ach_ch${c.id}`, unlocked)
    if (MISSIONS.every((m) => missionState(save, m).done)) unlock(save, 'achievements', 'ach_all_missions', unlocked)
  }
  if (sum.mode === 'endless') {
    save.bestEndless = Math.max(save.bestEndless, sum.distance)
    if (sum.distance >= 1000) {
      unlock(save, 'achievements', 'ach_endless_1000', unlocked)
      unlock(save, 'gifts', 'gift_balloon', unlocked)
    }
  }
  if (sum.mode === 'hunt') {
    save.bestHunt = Math.max(save.bestHunt, sum.hearts)
    if (sum.hearts >= 50) unlock(save, 'achievements', 'ach_hunt_50', unlocked)
  }
  if (sum.hearts > 0) unlock(save, 'achievements', 'ach_first_heart', unlocked)
  if (sum.golden > 0) unlock(save, 'achievements', 'ach_golden', unlocked)
  if (save.totalHearts >= 100) unlock(save, 'achievements', 'ach_100', unlocked)
  if (save.totalHearts >= 500) unlock(save, 'achievements', 'ach_500', unlocked)
  if (save.totalHearts >= 1500) unlock(save, 'achievements', 'ach_1500', unlocked)
  if (save.totalHearts >= 300) unlock(save, 'gifts', 'gift_chocolate', unlocked)

  const newOutfits = OUTFITS.filter((o) => outfitUnlocked(save, o) && !outfitsBefore.includes(o.id))
  const endingJustUnlocked = !endingBefore && endingUnlocked(save)

  return { unlocked, newMissions, chapterJustCompleted, newOutfits, endingJustUnlocked }
}
