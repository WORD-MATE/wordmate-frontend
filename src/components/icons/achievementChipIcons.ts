import achievementBattle20 from '@/assets/icons/achievement-battle-20.svg'
import achievementFirstStep20 from '@/assets/icons/achievement-first-step-20.svg'
import achievementFirstWin20 from '@/assets/icons/achievement-first-win-20.svg'
import achievementOwnPack20 from '@/assets/icons/achievement-own-pack-20.svg'
import achievementStreak20 from '@/assets/icons/achievement-streak-20.svg'
import achievementWords20 from '@/assets/icons/achievement-words-20.svg'
import achievementWrongMaster20 from '@/assets/icons/achievement-wrong-master-20.svg'

export const achievementChipIcons = {
  firstStep: achievementFirstStep20,
  streak: achievementStreak20,
  words: achievementWords20,
  wrongMaster: achievementWrongMaster20,
  ownPack: achievementOwnPack20,
  firstWin: achievementFirstWin20,
  battle: achievementBattle20,
} as const

export type AchievementChipIconId = keyof typeof achievementChipIcons
