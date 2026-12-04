import xpAdjustment24 from '@/assets/icons/xp-adjustment-24.svg'
import xpBattle24 from '@/assets/icons/xp-battle-24.svg'
import xpDailySentence24 from '@/assets/icons/xp-daily-sentence-24.svg'
import xpMission24 from '@/assets/icons/xp-mission-24.svg'
import xpStudy24 from '@/assets/icons/xp-study-24.svg'

export const xpIcons = {
  study: xpStudy24,
  battle: xpBattle24,
  dailySentence: xpDailySentence24,
  mission: xpMission24,
  adjustment: xpAdjustment24,
} as const

export type XpIconId = keyof typeof xpIcons
