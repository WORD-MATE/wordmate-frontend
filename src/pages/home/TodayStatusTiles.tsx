import { LevelBadgeIcon, StreakFire } from '@/components/icons/WordmateIcons'
import type { HomeStreak, LevelInfo } from '@/lib/types'

type Props = {
  streak?: HomeStreak | null
  level?: LevelInfo | null
}

export default function TodayStatusTiles({ streak, level }: Props) {
  const tiles = [
    { title: '연속 학습', value: `${streak?.current ?? 0}일`, progress: null },
    {
      title: level?.tier ?? '',
      value: `Lv.${level?.level ?? 0}`,
      progress: level ? Math.round((level.currentXp / Math.max(1, level.requiredXp)) * 100) : 0,
    },
    {
      title: '레벨 진행도',
      value: `${level?.currentXp ?? 0}/${level?.requiredXp ?? 0} XP`,
      progress: level ? Math.round((level.currentXp / Math.max(1, level.requiredXp)) * 100) : 0,
    },
  ]

  return (
    <section aria-label="오늘 상태" className="grid grid-cols-3 gap-2">
      {tiles.map((tile, index) => (
        <div
          key={tile.title || index}
          className="bg-background-card flex h-[88px] min-w-0 flex-col justify-between rounded-lg p-3"
        >
          <span className="text-content-muted flex items-center gap-1 truncate text-[11px] font-semibold">
            {index === 0 && <StreakFire />}
            {index === 1 && <LevelBadgeIcon />}
            {tile.title}
          </span>
          <strong className="text-content truncate text-[18px] leading-5 font-extrabold tracking-tight">
            {tile.value}
          </strong>
          {tile.progress !== null && (
            <span className="bg-background-disabled block h-1 overflow-clip rounded-full">
              <span className="bg-brand block h-full" style={{ width: `${tile.progress}%` }} />
            </span>
          )}
        </div>
      ))}
    </section>
  )
}
