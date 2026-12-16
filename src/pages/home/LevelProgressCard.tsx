import { LevelBadgeIcon } from '@/components/icons/WordmateIcons'
import type { LevelInfo } from '@/lib/types'

type Props = {
  level?: LevelInfo | null
}

export default function LevelProgressCard({ level }: Props) {
  if (!level) return null

  const remaining = level.requiredXp - level.currentXp
  const percent = Math.round((level.currentXp / Math.max(1, level.requiredXp)) * 100)

  return (
    <section className="bg-background-card flex flex-col gap-4 rounded-lg p-5">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          <p className="text-content text-[28px] leading-[33.6px] font-extrabold tracking-[-0.84px]">
            Lv.{level.level}
          </p>
          <p className="bg-background-disabled flex h-[22px] items-center gap-[3px] rounded-xs pr-[7px] pl-1">
            <LevelBadgeIcon />
            <span className="text-content-secondary text-xs leading-[14.4px] font-bold tracking-[-0.84px]">
              {level.tier}
            </span>
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="bg-background-disabled h-2 overflow-clip rounded-xs">
          <div className="bg-brand h-2" style={{ width: `${percent}%` }} />
        </div>
        <div className="flex items-center justify-between text-[13px] leading-[19.5px] font-medium tracking-[-0.15px]">
          <span className="text-content-muted">
            {level.currentXp} / {level.requiredXp} XP
          </span>
          <span className="text-content-muted">
            Lv.{level.level + 1}까지 <span className="text-content font-bold">{remaining} XP</span>
          </span>
        </div>
      </div>
    </section>
  )
}
