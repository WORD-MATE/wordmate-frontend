import Podium from '@/components/podium/Podium'
import { PodiumAvatarIcon, PodiumAvatarLargeIcon } from '@/components/icons/WordmateIcons'
import type { RankingEntry } from '@/lib/types'

export default function RankingPodium({ entries }: { entries: RankingEntry[] }) {
  return (
    <Podium
      label="상위 3명"
      variant="ranking"
      entries={entries.map((entry) => ({
        id: entry.user.userId,
        rank: entry.rank,
        avatar: entry.rank === 1 ? <PodiumAvatarLargeIcon /> : <PodiumAvatarIcon />,
        lines: (
          <>
            <span className="text-content max-w-full truncate pt-1.5 text-center text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
              {entry.user.name}
            </span>
            <span className="text-content-muted max-w-full truncate text-center text-xs leading-[18px] tracking-[-0.15px]">
              {entry.user.grade && entry.user.classNo
                ? `${entry.user.grade}학년 ${entry.user.classNo}반`
                : ''}
            </span>
            <span className="text-content-secondary text-center text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
              {entry.xp.toLocaleString('ko-KR')} XP
            </span>
          </>
        ),
      }))}
    />
  )
}
