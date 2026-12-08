import { CheckIcon } from '@/components/icons/WordmateIcons'
import { claimMission, getMissions } from '@/api/missions'
import { useApiMutation } from '@/hooks/useApiMutation'
import { useApiQuery } from '@/hooks/useApiQuery'

const missionPercent = (done: number, total: number) =>
  total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0

export default function DailyMissions() {
  const query = useApiQuery('missions', getMissions)
  const claim = useApiMutation(claimMission)

  const missions = (query.data?.daily ?? []).map((mission) => ({
    id: mission.missionId,
    label: mission.title,
    done: mission.progress,
    total: mission.target,
    reward: `+${mission.rewardXp} XP`,
    claimable: mission.status === 'CLAIMABLE',
    claimed: mission.status === 'CLAIMED',
  }))

  return (
    <section>
      <h2 className="text-content text-[18px] leading-[27px] font-bold tracking-[-0.36px]">
        일일 미션
      </h2>

      {query.loading && (
        <p className="text-content-muted pt-3.5 text-sm leading-[21px]">미션을 불러오고 있어요</p>
      )}

      {query.error && (
        <p role="status" className="text-content-muted pt-3.5 text-sm leading-[21px]">
          미션을 불러오지 못했어요
        </p>
      )}

      <ul className="bg-background-card mt-3.5 rounded-lg px-5 py-1">
        {missions.map((mission, index) => {
          const complete = mission.done >= mission.total

          return (
            <li
              key={mission.id}
              className={`flex items-center gap-3.5 py-3.5 ${
                index < missions.length - 1 ? 'border-border-default border-b' : ''
              }`}
            >
              <span
                className={`flex size-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                  complete ? 'bg-brand border-brand' : 'border-border-input'
                }`}
              >
                {complete && <CheckIcon />}
              </span>

              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="flex items-baseline justify-between">
                  <span className="text-content truncate text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
                    {mission.label}
                  </span>
                  <span className="text-content-muted shrink-0 text-xs leading-[18px] tracking-[-0.15px]">
                    {mission.done}/{mission.total}
                  </span>
                </span>
                <span className="bg-background-disabled block h-1 overflow-clip rounded-xs">
                  <span
                    className="bg-brand block h-1"
                    style={{ width: `${missionPercent(mission.done, mission.total)}%` }}
                  />
                </span>
              </span>

              {mission.claimable ? (
                <button
                  type="button"
                  aria-disabled={claim.pending}
                  onClick={async () => {
                    if (claim.pending) return

                    const result = await claim.run(mission.id)
                    if (result) query.reload()
                  }}
                  className="bg-brand flex h-9 min-w-24 shrink-0 items-center justify-center rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold text-[#0b0c0e] aria-disabled:opacity-60"
                >
                  {mission.reward} 받기
                </button>
              ) : (
                <span className="text-content-muted min-w-24 shrink-0 text-right text-[13px] leading-[19.5px] font-semibold tracking-[-0.15px]">
                  {mission.claimed ? '받음' : mission.reward}
                </span>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
