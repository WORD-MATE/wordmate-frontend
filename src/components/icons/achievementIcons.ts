import achievementBattle from '@/assets/icons/achievement-battle.svg'
import achievementFirstStep from '@/assets/icons/achievement-first-step.svg'
import achievementFirstWin from '@/assets/icons/achievement-first-win.svg'
import achievementFriends from '@/assets/icons/achievement-friends.svg'
import achievementMorning from '@/assets/icons/achievement-morning.svg'
import achievementOwnPack from '@/assets/icons/achievement-own-pack.svg'
import achievementStreak from '@/assets/icons/achievement-streak.svg'
import achievementWords from '@/assets/icons/achievement-words.svg'
import achievementWrongMaster from '@/assets/icons/achievement-wrong-master.svg'

export const achievementIcons = {
  streak: achievementStreak,
  friends: achievementFriends,
  firstWin: achievementFirstWin,
  ownPack: achievementOwnPack,
  words: achievementWords,
  firstStep: achievementFirstStep,
  morning: achievementMorning,
  battle: achievementBattle,
  wrongMaster: achievementWrongMaster,
} as const

export type AchievementIconId = keyof typeof achievementIcons
