import type { AchievementIconId } from '@/components/icons/achievementIcons'
import {
  achievementChipIcons,
  type AchievementChipIconId,
} from '@/components/icons/achievementChipIcons'
import type { Badge } from '@/api/social'

export type Achievement = {
  id: string
  icon: AchievementIconId
  name: string
  category: string
  description: string
  earnedDate?: string
}

export type AchievementFilter = 'all' | 'earned' | 'inProgress'

const iconKeywords: { icon: AchievementIconId; keywords: string[] }[] = [
  { icon: 'streak', keywords: ['연속'] },
  { icon: 'friends', keywords: ['친구'] },
  { icon: 'firstWin', keywords: ['승리', '1위'] },
  { icon: 'ownPack', keywords: ['단어팩'] },
  { icon: 'words', keywords: ['단어'] },
  { icon: 'morning', keywords: ['문장', '아침'] },
  { icon: 'battle', keywords: ['대결'] },
  { icon: 'wrongMaster', keywords: ['오답'] },
]

export const iconForAchievement = (name: string, condition: string): AchievementIconId => {
  const text = `${name} ${condition}`
  const match = iconKeywords.find((entry) =>
    entry.keywords.some((keyword) => text.includes(keyword)),
  )

  return match?.icon ?? 'firstStep'
}

const achievementDate = (iso: string) => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return undefined

  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
}

export const toAchievement = (badge: Badge): Achievement => ({
  id: badge.badgeId,
  icon: iconForAchievement(badge.name, badge.condition),
  name: badge.name,
  category: badge.condition,
  description: badge.description,
  earnedDate: badge.earned && badge.earnedAt !== null ? achievementDate(badge.earnedAt) : undefined,
})

export const achievementFilterOptions = (
  earned: number,
  inProgress: number,
): { id: AchievementFilter; label: string }[] => [
  { id: 'all', label: '전체' },
  { id: 'earned', label: `달성 ${earned}` },
  { id: 'inProgress', label: `진행 중 ${inProgress}` },
]

export function filterAchievements(achievements: Achievement[], filter: AchievementFilter) {
  if (filter === 'earned') {
    return achievements.filter((achievement) => achievement.earnedDate !== undefined)
  }
  if (filter === 'inProgress') {
    return achievements.filter((achievement) => achievement.earnedDate === undefined)
  }
  return achievements
}

const chipFallback: Record<string, AchievementChipIconId> = {
  friends: 'firstStep',
  morning: 'words',
}

export function chipIconForAchievement(name: string, condition: string): AchievementChipIconId {
  const icon = iconForAchievement(name, condition)

  return icon in achievementChipIcons
    ? (icon as AchievementChipIconId)
    : (chipFallback[icon] ?? 'firstStep')
}
