import type { SegmentedOption } from '@/components/controls/SegmentedTabs'
import type { MyRank, RankingEntry } from '@/api/ranking'
import type {
  RankingPeriod as ApiRankingPeriod,
  RankingScope as ApiRankingScope,
} from '@/api/types'

export type RankingScope = 'school' | 'grade' | 'classroom' | 'friends'
export type RankingPeriod = 'weekly' | 'monthly' | 'total'

export type RankedStudent = {
  id: string
  name: string
  grade: number | null
  classroom: number | null
  tier: string
  me?: boolean
  rank: number
  xp: number
  change: number
}

export const periodOptions: SegmentedOption<RankingPeriod>[] = [
  { id: 'weekly', label: '주간' },
  { id: 'monthly', label: '월간' },
  { id: 'total', label: '전체' },
]

export const scopeOptionsFor = (
  grade: number | null,
  classNo: number | null,
): SegmentedOption<RankingScope>[] => [
  { id: 'school', label: '학교 전체' },
  { id: 'grade', label: grade === null ? '학년' : `${grade}학년` },
  {
    id: 'classroom',
    label: grade === null || classNo === null ? '우리 반' : `${grade}학년 ${classNo}반`,
  },
  { id: 'friends', label: '친구' },
]

export const apiScope: Record<RankingScope, ApiRankingScope> = {
  school: 'SCHOOL',
  grade: 'GRADE',
  classroom: 'CLASS',
  friends: 'FRIENDS',
}

export const apiPeriod: Record<RankingPeriod, ApiRankingPeriod> = {
  weekly: 'WEEKLY',
  monthly: 'MONTHLY',
  total: 'ALL',
}

export const toRankedStudent = (entry: RankingEntry, myUserId: string | null): RankedStudent => ({
  id: entry.user.userId,
  name: entry.user.userId === myUserId ? '나' : entry.user.name,
  grade: entry.user.grade,
  classroom: entry.user.classNo,
  tier: entry.user.tier ?? '',
  me: entry.user.userId === myUserId,
  rank: entry.rank,
  xp: entry.xp,
  change: 0,
})

export type MyRankSummary = {
  rank: number
  change: number
  xp: number
  topPercent: number
  tier: string
  nextRank: number | null
  xpToNextRank: number
  progressPercent: number
}

export function toMyRankSummary(myRank: MyRank, tier: string): MyRankSummary | null {
  if (myRank.rank === null) return null

  const gap = myRank.gapToNext ?? 0
  const nextRank = myRank.rank > 1 ? myRank.rank - 1 : null

  return {
    rank: myRank.rank,
    change: myRank.change ?? 0,
    xp: myRank.xp,
    topPercent: myRank.topPercent ?? 100,
    tier,
    nextRank,
    xpToNextRank: gap,
    progressPercent:
      nextRank === null || myRank.xp + gap === 0
        ? 100
        : Math.min(100, Math.round((myRank.xp / (myRank.xp + gap)) * 100)),
  }
}

export const classroomLabel = (student: Pick<RankedStudent, 'grade' | 'classroom'>) =>
  student.grade === null || student.classroom === null
    ? ''
    : `${student.grade}학년 ${student.classroom}반`

export const studentCaption = (student: Pick<RankedStudent, 'grade' | 'classroom' | 'tier'>) =>
  [classroomLabel(student), student.tier].filter((part) => Boolean(part)).join(' · ')

export const formatXp = (xp: number) => xp.toLocaleString('ko-KR')
