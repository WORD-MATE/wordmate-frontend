import { render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import NoticeDetailPage from '@/pages/my-page/NoticeDetailPage'
import NoticesPage from '@/pages/my-page/NoticesPage'
import { paths } from '@/routes/paths'

const items = [
  {
    noticeId: 'notice-4',
    title: '11월 12일 새벽 서버 점검 안내',
    pinned: true,
    read: false,
    createdAt: '2026-11-02T09:00:00Z',
  },
  {
    noticeId: 'notice-3',
    title: '이용약관 개정 안내',
    pinned: false,
    read: true,
    createdAt: '2026-10-25T09:00:00Z',
  },
]

vi.mock('@/api/support', () => ({
  getNotices: () => Promise.resolve({ items, nextCursor: null }),
  getNotice: (noticeId: string) => {
    const notice = items.find((item) => item.noticeId === noticeId)

    return notice
      ? Promise.resolve({
          noticeId: notice.noticeId,
          title: notice.title,
          content:
            '더 안정적인 서비스를 위해 서버 점검을 진행해요.\n\n점검 중에는 앱과 웹을 이용할 수 없어요.',
          pinned: notice.pinned,
          createdAt: notice.createdAt,
          updatedAt: null,
        })
      : Promise.reject(new Error('not found'))
  },
}))

const renderList = async () => {
  const view = render(
    <MemoryRouter>
      <NoticesPage />
    </MemoryRouter>,
  )

  await screen.findByRole('list', { name: '공지 목록' })
  return view
}

const renderDetail = (noticeId: string) =>
  render(
    <MemoryRouter initialEntries={[`/my-page/notices/${noticeId}`]}>
      <Routes>
        <Route path={paths.noticeDetail} element={<NoticeDetailPage />} />
      </Routes>
    </MemoryRouter>,
  )

test('공지 목록과 고정·새 공지 표시를 보여준다', async () => {
  await renderList()

  const list = screen.getByRole('list', { name: '공지 목록' })
  const listItems = within(list).getAllByRole('listitem')
  expect(listItems).toHaveLength(2)

  expect(within(listItems[0]).getByText('고정')).toBeInTheDocument()
  expect(within(listItems[0]).getByText('새 공지')).toBeInTheDocument()
  expect(within(listItems[0]).getByText('2026.11.02')).toBeInTheDocument()
  expect(within(listItems[1]).queryByText('고정')).not.toBeInTheDocument()
  expect(within(listItems[1]).queryByText('새 공지')).not.toBeInTheDocument()
})

test('공지를 누르면 상세로 간다', async () => {
  await renderList()

  expect(screen.getByRole('link', { name: /11월 12일 새벽 서버 점검 안내/ })).toHaveAttribute(
    'href',
    '/my-page/notices/notice-4',
  )
})

test('공지 상세는 제목과 본문을 보여준다', async () => {
  renderDetail('notice-4')

  expect(
    await screen.findByRole('heading', { name: '11월 12일 새벽 서버 점검 안내' }),
  ).toBeInTheDocument()
  expect(screen.getByText('더 안정적인 서비스를 위해 서버 점검을 진행해요.')).toBeInTheDocument()
  expect(screen.getByText(/점검 중에는 앱과 웹을 이용할 수 없어요/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '공지사항 목록으로 돌아가기' })).toHaveAttribute(
    'href',
    '/my-page/notices',
  )
})

test('없는 공지면 안내를 보여준다', async () => {
  renderDetail('notice-999')

  expect(await screen.findByRole('heading', { name: '공지를 찾을 수 없어요' })).toBeInTheDocument()
})
