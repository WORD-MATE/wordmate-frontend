import type { AchievementIconId } from '@/components/icons/achievementIcons'

export type Achievement = {
  id: string
  icon: AchievementIconId
  name: string
  category: string
  description: string
  earnedDate?: string
  progress?: { current: number; goal: number }
}

export const achievementList: Achievement[] = [
  {
    id: 'streak-7',
    icon: 'streak',
    name: '7일 연속 학습',
    category: '학습',
    description: '7일 동안 하루도 빠짐없이 학습',
    earnedDate: '2026.11.07',
  },
  {
    id: 'friends-5',
    icon: 'friends',
    name: '함께 공부해요',
    category: '친구',
    description: '친구 5명 만들기',
    earnedDate: '2026.10.20',
  },
  {
    id: 'first-win',
    icon: 'firstWin',
    name: '첫 승리',
    category: '대결',
    description: '대결에서 처음으로 1위',
    earnedDate: '2026.09.15',
  },
  {
    id: 'own-pack',
    icon: 'ownPack',
    name: '나만의 단어팩',
    category: '학습',
    description: '내 단어팩을 처음 만들었어요',
    earnedDate: '2026.05.02',
  },
  {
    id: 'words-100',
    icon: 'words',
    name: '단어 100개',
    category: '학습',
    description: '단어 100개를 학습',
    earnedDate: '2026.04.11',
  },
  {
    id: 'first-step',
    icon: 'firstStep',
    name: '첫걸음',
    category: '학습',
    description: '처음으로 학습을 끝까지 마쳤어요',
    earnedDate: '2026.03.04',
  },
  {
    id: 'morning',
    icon: 'morning',
    name: '아침형 학습자',
    category: '오늘의 문장',
    description: '오늘의 문장 퀴즈를 7일 연속 완료',
    progress: { current: 6, goal: 7 },
  },
  {
    id: 'words-1000',
    icon: 'words',
    name: '단어 1000개',
    category: '학습',
    description: '단어 1,000개를 학습',
    progress: { current: 640, goal: 1000 },
  },
  {
    id: 'battle-10',
    icon: 'battle',
    name: '대결 10승',
    category: '대결',
    description: '대결에서 1위를 10번',
    progress: { current: 3, goal: 10 },
  },
  {
    id: 'streak-30',
    icon: 'streak',
    name: '30일 연속 학습',
    category: '학습',
    description: '30일 동안 하루도 빠짐없이 학습',
    progress: { current: 7, goal: 30 },
  },
  {
    id: 'wrong-master',
    icon: 'wrongMaster',
    name: '오답 정복',
    category: '학습',
    description: '오답노트에서 단어 10개를 졸업',
    progress: { current: 2, goal: 10 },
  },
]

export type AchievementFilter = 'all' | 'earned' | 'inProgress'

export const earnedCount = achievementList.filter(
  (achievement) => achievement.earnedDate !== undefined,
).length

export const inProgressCount = achievementList.length - earnedCount

export const achievementFilterOptions: { id: AchievementFilter; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'earned', label: `달성 ${earnedCount}` },
  { id: 'inProgress', label: `진행 중 ${inProgressCount}` },
]

export function filterAchievements(filter: AchievementFilter) {
  if (filter === 'earned') {
    return achievementList.filter((achievement) => achievement.earnedDate !== undefined)
  }
  if (filter === 'inProgress') {
    return achievementList.filter((achievement) => achievement.earnedDate === undefined)
  }
  return achievementList
}
