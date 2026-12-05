import { LevelBadgeIcon, StreakFire } from '@/components/icons/WordmateIcons'
import { useTodayXp } from '@/pages/home/useTodayXp'

type TodayStatusTilesProps = {
  streakDays: number
  level: number
  tier: string
  levelProgressPercent: number
}

export default function TodayStatusTiles({
  streakDays,
  level,
  tier,
  levelProgressPercent,
}: TodayStatusTilesProps) {
  const todayXp = useTodayXp()
  const xpPercent = Math.min(100, Math.round((todayXp.earned / todayXp.cap) * 100))

  const tiles = [
    { title: '연속 학습', value: `${streakDays}일`, progress: null },
    { title: tier, value: null, progress: levelProgressPercent },
    { title: '오늘 XP', value: `${todayXp.earned}/${todayXp.cap}`, progress: xpPercent },
  ]

  return (
    <section aria-label="오늘 상태" className="grid grid-cols-3 gap-2">
      {tiles.map((tile, index) => (
        <div
          key={tile.title}
          className="bg-background-card flex h-[88px] min-w-0 flex-col justify-between rounded-lg p-3"
        >
          <span className="text-content-muted flex items-center gap-1 truncate text-[11px] font-semibold">
            {index === 0 && <StreakFire />}
            {index === 1 && <LevelBadgeIcon />}
            {tile.title}
          </span>
          {tile.value ? (
            <strong className="text-content truncate text-[18px] leading-5 font-extrabold tracking-tight">
              {tile.value}
            </strong>
          ) : (
            <span className="text-content text-[18px] leading-5 font-extrabold tracking-tight">
              Lv.{level}
            </span>
          )}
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
