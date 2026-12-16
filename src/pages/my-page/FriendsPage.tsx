import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import { AvatarMediumIcon, Check16Icon, SearchIcon } from '@/components/icons/WordmateIcons'
import PageTitle from '@/components/layout/PageTitle'
import ConfirmDialog from '@/pages/my-page/ConfirmDialog'
import {
  acceptFriendRequest,
  blockUser,
  cancelFriendRequest,
  getBlocks,
  getFriendRequests,
  getFriends,
  sendFriendRequest,
  unblockUser,
} from '@/api/social'
import { searchUsers } from '@/api/users'
import { useApiMutation } from '@/hooks/useApiMutation'
import { useApiQuery } from '@/hooks/useApiQuery'
import {
  friendSubtitle,
  toFriend,
  toPerson,
  toReceivedRequest,
  toSentRequest,
  type Friend,
  type FriendRequest,
  type FriendTab,
} from '@/pages/my-page/friendsData'
import { friendProfilePath, paths } from '@/routes/paths'

function PersonRow({
  name,
  subtitle,
  to,
  children,
}: {
  name: string
  subtitle: string
  to?: string
  children: ReactNode
}) {
  const body = (
    <>
      <span className="bg-background-icon flex size-11 shrink-0 items-center justify-center rounded-md">
        <AvatarMediumIcon />
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
        <span className="text-content truncate text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
          {name}
        </span>
        <span className="text-content-secondary truncate text-[13px] leading-[19.5px] tracking-[-0.15px]">
          {subtitle}
        </span>
      </span>
    </>
  )

  return (
    <li className="border-border-default flex items-center gap-3 border-b py-3.5 last:border-b-0">
      {to ? (
        <Link to={to} className="flex min-w-0 flex-1 items-center gap-3">
          {body}
        </Link>
      ) : (
        <span className="flex min-w-0 flex-1 items-center gap-3">{body}</span>
      )}

      <span className="flex shrink-0 items-center gap-1.5">{children}</span>
    </li>
  )
}

const subtleButton =
  'bg-background-subtle text-content hover:bg-background-disabled flex h-9 items-center justify-center gap-2 rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold'

const brandButton =
  'bg-brand text-content-on-accent hover:bg-brand-strong flex h-9 items-center justify-center rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold'

const quietButton =
  'text-content-secondary hover:text-content flex h-9 items-center justify-center rounded-sm px-2 text-[13px] leading-[19.5px] font-bold'

export default function FriendsPage() {
  const [tab, setTab] = useState<FriendTab>('friends')
  const [keyword, setKeyword] = useState('')
  const [blockTarget, setBlockTarget] = useState<Friend | null>(null)

  const friendsQuery = useApiQuery('friends', getFriends)
  const requestsQuery = useApiQuery('friends/requests', getFriendRequests)
  const blocksQuery = useApiQuery('blocks', getBlocks)

  const trimmedKeyword = keyword.trim()
  const searchQuery = useApiQuery(`users/search/${trimmedKeyword}`, () =>
    trimmedKeyword.length < 2
      ? Promise.resolve({ items: [], nextCursor: null })
      : searchUsers({ q: trimmedKeyword, size: 10 }),
  )

  const accept = useApiMutation(acceptFriendRequest)
  const cancel = useApiMutation(cancelFriendRequest)
  const block = useApiMutation(blockUser)
  const unblock = useApiMutation(unblockUser)
  const sendRequest = useApiMutation(sendFriendRequest)

  const friends = (friendsQuery.data ?? []).map((friend) => toFriend(friend.user))
  const received = (requestsQuery.data?.received ?? []).map(toReceivedRequest)
  const sent = (requestsQuery.data?.sent ?? []).map(toSentRequest)
  const blocked = (blocksQuery.data ?? []).map((item) => toPerson(item.user))
  const searchResults = (searchQuery.data?.items ?? []).map(toPerson)

  const reloadAll = () => {
    friendsQuery.reload()
    requestsQuery.reload()
    blocksQuery.reload()
  }

  const tabOptions = [
    { id: 'friends' as const, label: `친구 ${friends.length}` },
    { id: 'received' as const, label: `받은 요청 ${received.length}` },
    { id: 'sent' as const, label: `보낸 요청 ${sent.length}` },
    { id: 'blocked' as const, label: `차단 ${blocked.length}` },
  ]

  const acceptRequest = async (request: FriendRequest) => {
    await accept.run(request.id)
    reloadAll()
  }

  const rejectRequest = async (request: FriendRequest) => {
    await cancel.run(request.id)
    requestsQuery.reload()
  }

  const blockFriend = async (friend: Friend) => {
    setBlockTarget(null)
    await block.run(friend.id)
    reloadAll()
  }

  const emptyMessage = (message: string) => (
    <p className="bg-background-card text-content-secondary rounded-lg px-4 py-10 text-center text-sm leading-[21px]">
      {message}
    </p>
  )

  return (
    <div className="flex flex-col">
      <PageTitle title="친구" backTo={paths.myPage} backLabel="마이페이지로 돌아가기" />

      <div className="desktop:grid-cols-[1fr_360px] grid grid-cols-1 gap-x-3 gap-y-6">
        <div className="flex min-w-0 flex-col gap-4">
          <SegmentedTabs
            label="친구 목록 보기"
            options={tabOptions}
            value={tab}
            onChange={setTab}
          />

          {tab === 'friends' &&
            (friends.length === 0 ? (
              emptyMessage('아직 친구가 없어요. 이름이나 학번으로 찾아보세요.')
            ) : (
              <ul aria-label="친구 목록" className="bg-background-card rounded-lg px-4 py-1">
                {friends.map((friend) => (
                  <PersonRow
                    key={friend.id}
                    name={friend.name}
                    subtitle={friendSubtitle(friend)}
                    to={friendProfilePath(friend.id)}
                  >
                    <button
                      type="button"
                      onClick={() => setBlockTarget(friend)}
                      aria-label={`${friend.name} 차단하기`}
                      className={subtleButton}
                    >
                      <Check16Icon />
                      친구
                    </button>
                  </PersonRow>
                ))}
              </ul>
            ))}

          {tab === 'received' &&
            (received.length === 0 ? (
              emptyMessage('받은 친구 요청이 없어요.')
            ) : (
              <ul aria-label="받은 요청" className="bg-background-card rounded-lg px-4 py-1">
                {received.map((request) => (
                  <PersonRow
                    key={request.id}
                    name={request.name}
                    subtitle={`${request.classroom} · ${request.note}`}
                  >
                    <button
                      type="button"
                      onClick={() => acceptRequest(request)}
                      className={brandButton}
                    >
                      수락
                    </button>
                    <button
                      type="button"
                      onClick={() => rejectRequest(request)}
                      className={quietButton}
                    >
                      거절
                    </button>
                  </PersonRow>
                ))}
              </ul>
            ))}

          {tab === 'sent' &&
            (sent.length === 0 ? (
              emptyMessage('보낸 친구 요청이 없어요.')
            ) : (
              <ul aria-label="보낸 요청" className="bg-background-card rounded-lg px-4 py-1">
                {sent.map((request) => (
                  <PersonRow
                    key={request.id}
                    name={request.name}
                    subtitle={`${request.classroom} · ${request.note}`}
                  >
                    <button
                      type="button"
                      onClick={() => rejectRequest(request)}
                      className={quietButton}
                    >
                      요청 취소
                    </button>
                  </PersonRow>
                ))}
              </ul>
            ))}

          {tab === 'blocked' &&
            (blocked.length === 0 ? (
              emptyMessage('차단한 사람이 없어요.')
            ) : (
              <ul aria-label="차단 목록" className="bg-background-card rounded-lg px-4 py-1">
                {blocked.map((person) => (
                  <PersonRow key={person.id} name={person.name} subtitle={person.classroom}>
                    <button
                      type="button"
                      onClick={async () => {
                        await unblock.run(person.id)
                        reloadAll()
                      }}
                      className={quietButton}
                    >
                      차단 해제
                    </button>
                  </PersonRow>
                ))}
              </ul>
            ))}
        </div>

        <div className="desktop:sticky desktop:top-22 desktop:order-none desktop:self-start order-first">
          <section
            aria-label="친구 찾기"
            className="bg-background-card flex flex-col gap-3 rounded-lg p-5"
          >
            <h2 className="text-content text-base leading-6 font-bold tracking-[-0.15px]">
              친구 찾기
            </h2>

            <div className="relative">
              <span className="pointer-events-none absolute top-4 left-3.5 flex size-[18px] items-center justify-center">
                <SearchIcon />
              </span>
              <input
                type="search"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                aria-label="이름 또는 학번으로 친구 찾기"
                placeholder="이름 또는 학번 (예: 2201)"
                className="bg-background-subtle text-content placeholder:text-content-muted focus-visible:ring-content h-[50px] w-full rounded-md pr-3.5 pl-[42px] text-[15px] outline-none focus-visible:ring-2"
              />
            </div>

            {trimmedKeyword.length >= 2 && (
              <ul aria-label="찾은 사용자" className="flex flex-col">
                {searchResults.length === 0 ? (
                  <li className="text-content-muted py-2 text-[13px] leading-[19.5px]">
                    {searchQuery.loading ? '찾고 있어요' : '검색 결과가 없어요'}
                  </li>
                ) : (
                  searchResults.map((person) => (
                    <li
                      key={person.id}
                      className="border-border-default flex items-center gap-3 border-b py-2.5 last:border-b-0"
                    >
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-content truncate text-sm leading-[21px] font-bold">
                          {person.name}
                        </span>
                        <span className="text-content-secondary truncate text-xs leading-[18px]">
                          {person.classroom}
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          await sendRequest.run(person.id)
                          requestsQuery.reload()
                        }}
                        className={brandButton}
                      >
                        친구 요청
                      </button>
                    </li>
                  ))
                )}
              </ul>
            )}

            <p className="text-content-muted text-[13px] leading-[19.5px] tracking-[-0.15px]">
              상대가 수락하면 친구 랭킹에서 함께 보여요.
            </p>
          </section>
        </div>
      </div>

      {blockTarget && (
        <ConfirmDialog
          title={`${blockTarget.name}님을 차단할까요?`}
          description="친구와 친구 요청이 모두 끊기고, 상대는 나에게 친구 요청·리액션을 보낼 수 없어요. 상대에게 알림은 가지 않아요."
          confirmLabel="차단"
          destructive
          onClose={() => setBlockTarget(null)}
          onConfirm={() => blockFriend(blockTarget)}
        />
      )}
    </div>
  )
}
