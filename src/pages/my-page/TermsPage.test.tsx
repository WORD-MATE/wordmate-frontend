import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import TermsPage from '@/pages/my-page/TermsPage'

const policies = {
  TERMS: {
    type: 'TERMS' as const,
    version: 'v2',
    title: '서비스 이용약관',
    effectiveAt: '2026-09-01T00:00:00Z',
    content:
      '제1조 (목적)\n이 약관은 WORD MATE 이용 조건을 정해요.\n제2조 (용어의 정의)\n회원은 학교 계정으로 로그인한 사람이에요.',
    history: [{ version: 'v1', effectiveAt: '2026-03-01T00:00:00Z' }],
  },
  PRIVACY: {
    type: 'PRIVACY' as const,
    version: 'v3',
    title: '개인정보처리방침',
    effectiveAt: '2026-09-01T00:00:00Z',
    content: '1. 수집하는 정보\n이름과 학년·반을 학교 계정에서 가져와요.',
    history: [],
  },
}

vi.mock('@/api/policies', () => ({
  getPolicy: (type: 'TERMS' | 'PRIVACY') => Promise.resolve(policies[type]),
}))

const renderPage = async () => {
  const view = render(
    <MemoryRouter>
      <TermsPage />
    </MemoryRouter>,
  )

  await screen.findByRole('article', { name: '서비스 이용약관' })
  return view
}

test('이용약관을 먼저 보여준다', async () => {
  await renderPage()

  const doc = screen.getByRole('article', { name: '서비스 이용약관' })
  expect(within(doc).getByRole('heading', { name: '서비스 이용약관' })).toBeInTheDocument()
  expect(within(doc).getByText('v2 · 2026.09.01 시행')).toBeInTheDocument()
  expect(within(doc).getByRole('heading', { name: '제1조 (목적)' })).toBeInTheDocument()
  expect(within(doc).getAllByRole('heading', { level: 3 })).toHaveLength(2)
  expect(within(doc).getByText('이 약관은 WORD MATE 이용 조건을 정해요.')).toBeInTheDocument()
})

test('개인정보처리방침 탭으로 바꾼다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '개인정보처리방침' }))

  const doc = await screen.findByRole('article', { name: '개인정보처리방침' })
  expect(within(doc).getByText('v3 · 2026.09.01 시행')).toBeInTheDocument()
  expect(within(doc).getByRole('heading', { name: '1. 수집하는 정보' })).toBeInTheDocument()
})
