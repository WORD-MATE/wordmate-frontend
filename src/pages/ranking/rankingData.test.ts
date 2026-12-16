import { classroomLabel, studentCaption, toMyRankSummary, toRankedStudent } from './rankingData'
import type { MyRank, RankingEntry } from '@/api/ranking'

const entry = (grade: number | null, classNo: number | null): RankingEntry => ({
  rank: 4,
  user: { userId: 'u-1', name: '한국', grade, classNo, avatarId: 'a', tier: '골드' },
  xp: 120,
})

const myRank = (change: number | null): MyRank => ({
  rank: 4,
  topPercent: 20,
  xp: 120,
  gapToNext: 30,
  change,
  rankingPublic: true,
})

test('학년·반이 없는 사용자는 학급 라벨을 비운다', () => {
  const student = toRankedStudent(entry(null, null), 'me-1')

  expect(classroomLabel(student)).toBe('')
  expect(studentCaption(student)).toBe('골드')
})

test('학년·반이 있으면 학급과 티어를 함께 보여준다', () => {
  const student = toRankedStudent(entry(2, 3), 'me-1')

  expect(classroomLabel(student)).toBe('2학년 3반')
  expect(studentCaption(student)).toBe('2학년 3반 · 골드')
})

test('순위 변동이 없으면 0으로 다룬다', () => {
  expect(toMyRankSummary(myRank(null), '골드')?.change).toBe(0)
  expect(toMyRankSummary(myRank(-2), '골드')?.change).toBe(-2)
})
