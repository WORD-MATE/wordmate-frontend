import type { SegmentedOption } from '@/components/controls/SegmentedTabs'

export type RankingScope = 'school' | 'grade' | 'classroom' | 'friends'
export type RankingPeriod = 'weekly' | 'monthly' | 'total'

export type RankingStudent = {
  id: string
  name: string
  grade: number
  classroom: number
  tier: string
  friend?: boolean
  me?: boolean
  xp: Record<RankingPeriod, number>
  change: Record<RankingPeriod, number>
}

export type RankedStudent = Omit<RankingStudent, 'xp' | 'change'> & {
  rank: number
  xp: number
  change: number
}

export const scopeOptions: SegmentedOption<RankingScope>[] = [
  { id: 'school', label: '학교 전체' },
  { id: 'grade', label: '2학년' },
  { id: 'classroom', label: '2학년 2반' },
  { id: 'friends', label: '친구' },
]

export const periodOptions: SegmentedOption<RankingPeriod>[] = [
  { id: 'weekly', label: '주간' },
  { id: 'monthly', label: '월간' },
  { id: 'total', label: '전체' },
]

export const myGrade = 2
export const myClassroom = 2

const student = (
  id: string,
  name: string,
  grade: number,
  classroom: number,
  tier: string,
  weekly: number,
  monthly: number,
  total: number,
  changes: [number, number, number],
  extra: Partial<RankingStudent> = {},
): RankingStudent => ({
  id,
  name,
  grade,
  classroom,
  tier,
  xp: { weekly, monthly, total },
  change: { weekly: changes[0], monthly: changes[1], total: changes[2] },
  ...extra,
})

export const rankingStudents: RankingStudent[] = [
  student('joseongmok', '조성목', 1, 3, '골드', 1840, 6120, 18240, [2, 1, 0], { friend: true }),
  student('anyul', '안율', 1, 4, '골드', 1732, 5980, 17420, [-1, 2, 0], { friend: true }),
  student('hanguk2', '한국', 2, 2, '실버', 1624, 5410, 16240, [1, -1, 0]),
  student('yangjiwoo', '양지우', 1, 3, '실버', 1549, 5180, 15490, [3, 0, 1]),
  student('okmulgyeol', '옥물결', 1, 3, '실버', 1441, 4860, 14410, [1, -2, 0], { friend: true }),
  student('seoyeon', '이서연', 2, 2, '실버', 1333, 4520, 13330, [-2, 1, 0]),
  student('jiho', '박지호', 2, 1, '실버', 1258, 4310, 12580, [0, 0, 2]),
  student('yuna', '최유나', 2, 2, '실버', 1150, 3980, 11500, [4, 2, 0], { friend: true }),
  student('dowon', '정도원', 2, 3, '실버', 1042, 3640, 10420, [-1, -1, 1]),
  student('harin', '강하린', 1, 2, '브론즈', 967, 3410, 9670, [1, 0, 0]),
  student('minjun', '오민준', 2, 1, '브론즈', 859, 3120, 8590, [0, 1, -1]),
  student('ssong', '송채원', 2, 4, '브론즈', 751, 2870, 7510, [-3, 0, 0]),
  student('junseo', '임준서', 1, 1, '브론즈', 676, 2540, 6760, [2, -1, 0]),
  student('nayoon', '한나윤', 2, 3, '브론즈', 568, 2210, 5680, [1, 1, 0]),
  student('sion', '배시온', 3, 1, '브론즈', 460, 1980, 4600, [-1, 0, 1]),
  student('yeeun', '구예은', 3, 2, '브론즈', 438, 1870, 4380, [0, -2, 0]),
  student('taeoh', '신태오', 1, 4, '브론즈', 424, 1760, 4240, [2, 0, 0]),
  student('seoa', '문서아', 3, 3, '브론즈', 419, 1690, 4190, [-1, 1, 0]),
  student('gunwoo', '유건우', 2, 4, '브론즈', 416, 1620, 4160, [0, 0, -1]),
  student('arin', '노아린', 1, 2, '브론즈', 414, 1580, 4140, [1, 0, 0]),
  student('hyunwoo', '천현우', 3, 2, '브론즈', 450, 1540, 4100, [-2, -1, 0]),
  student('subin', '남수빈', 1, 1, '브론즈', 448, 1500, 4060, [0, 2, 0]),
  student('me', '한국', 2, 2, '실버', 412, 1460, 4020, [5, 1, 0], { me: true }),
  student('yerin', '조예린', 3, 4, '브론즈', 398, 1420, 3980, [-1, 0, 0]),
  student('doyun', '백도윤', 2, 3, '브론즈', 372, 1380, 3860, [0, -1, 1]),
]

export function inScope(student: RankingStudent, scope: RankingScope) {
  if (scope === 'grade') return student.grade === myGrade
  if (scope === 'classroom') return student.grade === myGrade && student.classroom === myClassroom
  if (scope === 'friends') return Boolean(student.friend) || Boolean(student.me)
  return true
}

export function rankStudents(
  students: RankingStudent[],
  scope: RankingScope,
  period: RankingPeriod,
): RankedStudent[] {
  return students
    .filter((student) => inScope(student, scope))
    .map((student) => ({
      ...student,
      xp: student.xp[period],
      change: student.change[period],
    }))
    .sort((a, b) => b.xp - a.xp)
    .map((student, index) => ({ ...student, rank: index + 1 }))
}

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

export function summarizeMyRank(ranked: RankedStudent[]): MyRankSummary | null {
  const me = ranked.find((student) => student.me)
  if (!me) return null

  const ahead = ranked[me.rank - 2] ?? null
  const xpToNextRank = ahead ? Math.max(0, ahead.xp - me.xp) : 0
  const behindXp = ranked[me.rank]?.xp ?? me.xp
  const span = ahead ? Math.max(1, ahead.xp - behindXp) : 1

  return {
    rank: me.rank,
    change: me.change,
    xp: me.xp,
    topPercent: Math.max(1, Math.round((me.rank / ranked.length) * 100)),
    tier: me.tier,
    nextRank: ahead ? ahead.rank : null,
    xpToNextRank,
    progressPercent: ahead ? Math.min(100, Math.round(((me.xp - behindXp) / span) * 100)) : 100,
  }
}

export const classroomLabel = (student: Pick<RankingStudent, 'grade' | 'classroom'>) =>
  `${student.grade}학년 ${student.classroom}반`

export const formatXp = (xp: number) => xp.toLocaleString('ko-KR')
