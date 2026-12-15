import { RankingAvatarIcon } from '@/components/icons/WordmateIcons'
import type { RankingEntry } from '@/lib/types'
import { useAuth } from '@/lib/AuthContext'

export default function RankingList({ entries }: { entries: RankingEntry[] }) {
  const { user } = useAuth()

  if (entries.length === 0) {
    return (
      <p className="bg-background-card text-content-secondary rounded-lg px-4 py-8 text-center text-sm leading-[21px] tracking-[-0.15px]">
        아직 순위에 오른 사람이 없어요.
      </p>
    )
  }

  return (
    <ol className="bg-background-card flex flex-col rounded-lg px-4 py-1">
      {entries.map((entry) => {
        const isMe = entry.user.userId === user?.userId
        return (
          <li
            key={entry.user.userId}
            className={`border-border-default flex items-center gap-3 border-b py-3 last:border-b-0 ${
              isMe ? 'bg-background-disabled -mx-2 rounded-sm px-2' : ''
            }`}
          >
            <span className="text-content-secondary w-7 shrink-0 text-center text-base leading-6 font-extrabold tracking-[-0.15px]">
              {entry.rank}
              <span className="sr-only">위</span>
            </span>

            <span className="bg-content/7 flex size-10 shrink-0 items-center justify-center overflow-clip rounded-md">
              <RankingAvatarIcon />
            </span>

            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-content truncate text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
                {entry.user.name}
              </span>
              <span className="text-content-secondary truncate text-[13px] leading-[19.5px] tracking-[-0.15px]">
                {entry.user.grade && entry.user.classNo
                  ? `${entry.user.grade}학년 ${entry.user.classNo}반`
                  : ''}
              </span>
            </span>

            <span className="text-content flex min-w-20 shrink-0 items-baseline justify-end text-[15px] leading-[22.5px] font-extrabold tracking-[-0.15px]">
              {entry.xp.toLocaleString('ko-KR')}
              <span className="text-content-muted text-[11px] leading-[16.5px] font-extrabold">
                &nbsp;XP
              </span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
