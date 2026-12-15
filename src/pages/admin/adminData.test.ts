import {
  adminUsers,
  findForbiddenWord,
  forbiddenWords,
  userAffiliation,
} from '@/pages/admin/adminData'

test('단어 경계를 넘는 조합은 금칙어로 보지 않는다', () => {
  expect(findForbiddenWord('중간고사 시 발표용', forbiddenWords)).toBeNull()
})

test('붙여 쓰거나 숫자·기호·띄어쓰기로 우회한 금칙어는 잡는다', () => {
  expect(findForbiddenWord('시발', forbiddenWords)?.word).toBe('시발')
  expect(findForbiddenWord('시1발', forbiddenWords)?.word).toBe('시발')
  expect(findForbiddenWord('시 발', forbiddenWords)?.word).toBe('시발')
  expect(findForbiddenWord('f u c k', forbiddenWords)?.word).toBe('fuck')
})

test('허용 단어는 금칙어 검사에서 빠진다', () => {
  const words = [
    ...forbiddenWords,
    { wordId: 'x', word: 'ass', type: 'FORBIDDEN' as const, updatedAt: '2026-10-01' },
  ]
  expect(findForbiddenWord('assume', words)).toBeNull()
  expect(findForbiddenWord('class', words)).toBeNull()
})

test('학년·반·번호가 없으면 해당 조각을 빼고 보여준다', () => {
  const student = adminUsers.find((user) => user.role === 'STUDENT')!
  expect(userAffiliation({ ...student, grade: 2, classNo: 3, number: 4 })).toBe('2학년 3반 4번')
  expect(userAffiliation({ ...student, grade: 2, classNo: null, number: null })).toBe('2학년')
  expect(userAffiliation({ ...student, grade: null, classNo: null, number: null })).toBe('-')
  expect(userAffiliation(adminUsers.find((user) => user.role === 'TEACHER')!)).toBe('교사')
})
