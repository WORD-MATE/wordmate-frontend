import type { AchievementChipIconId } from '@/components/icons/achievementChipIcons'

export type ProfileAchievement = {
  id: AchievementChipIconId | string
  icon: AchievementChipIconId
  name: string
}

export type FriendProfile = {
  id: string
  name: string
  classroom: string
  level: number
  tier: string
  featuredBadge: string
  schoolRank: number
  weeklyXp: number
  achievements: ProfileAchievement[]
}

export const friendProfiles: FriendProfile[] = [
  {
    id: 'f-1',
    name: '조성목',
    classroom: '1학년 3반',
    level: 23,
    tier: '골드',
    featuredBadge: '9월 월간 금',
    schoolRank: 2,
    weeklyXp: 1732,
    achievements: [
      { id: 'first-step', icon: 'firstStep', name: '첫걸음' },
      { id: 'streak-7', icon: 'streak', name: '7일 연속 학습' },
      { id: 'streak-30', icon: 'streak', name: '30일 연속 학습' },
      { id: 'words-100', icon: 'words', name: '단어 100개' },
      { id: 'words-1000', icon: 'words', name: '단어 1000개' },
      { id: 'wrong-master', icon: 'wrongMaster', name: '오답 정복' },
      { id: 'own-pack', icon: 'ownPack', name: '나만의 단어팩' },
      { id: 'first-win', icon: 'firstWin', name: '첫 승리' },
      { id: 'battle-10', icon: 'battle', name: '대결 10승' },
    ],
  },
  {
    id: 'f-2',
    name: '박지호',
    classroom: '1학년 3반',
    level: 22,
    tier: '골드',
    featuredBadge: '10월 3주차 주간 동',
    schoolRank: 5,
    weeklyXp: 1480,
    achievements: [
      { id: 'first-step', icon: 'firstStep', name: '첫걸음' },
      { id: 'streak-7', icon: 'streak', name: '7일 연속 학습' },
      { id: 'words-100', icon: 'words', name: '단어 100개' },
      { id: 'first-win', icon: 'firstWin', name: '첫 승리' },
    ],
  },
  {
    id: 'f-3',
    name: '김하늘',
    classroom: '1학년 3반',
    level: 21,
    tier: '실버',
    featuredBadge: '10월 2주차 주간 상위 10%',
    schoolRank: 9,
    weeklyXp: 1120,
    achievements: [
      { id: 'first-step', icon: 'firstStep', name: '첫걸음' },
      { id: 'streak-7', icon: 'streak', name: '7일 연속 학습' },
      { id: 'words-100', icon: 'words', name: '단어 100개' },
      { id: 'own-pack', icon: 'ownPack', name: '나만의 단어팩' },
    ],
  },
  {
    id: 'f-4',
    name: '이서준',
    classroom: '1학년 3반',
    level: 20,
    tier: '실버',
    featuredBadge: '9월 3주차 주간 상위 10%',
    schoolRank: 14,
    weeklyXp: 980,
    achievements: [
      { id: 'first-step', icon: 'firstStep', name: '첫걸음' },
      { id: 'words-100', icon: 'words', name: '단어 100개' },
      { id: 'battle-10', icon: 'battle', name: '대결 10승' },
    ],
  },
  {
    id: 'f-5',
    name: '최유진',
    classroom: '1학년 3반',
    level: 19,
    tier: '실버',
    featuredBadge: '9월 1주차 주간 상위 10%',
    schoolRank: 21,
    weeklyXp: 860,
    achievements: [
      { id: 'first-step', icon: 'firstStep', name: '첫걸음' },
      { id: 'wrong-master', icon: 'wrongMaster', name: '오답 정복' },
    ],
  },
]

export const findFriendProfile = (friendId: string) =>
  friendProfiles.find((profile) => profile.id === friendId) ?? null

export const profileSubtitle = (profile: FriendProfile) =>
  `${profile.classroom} · Lv.${profile.level} ${profile.tier}`
