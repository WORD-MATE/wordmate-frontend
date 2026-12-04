import { ParticipantSmallIcon } from '@/components/icons/WordmateIcons'
import { formatScore, type BattleResultPlayer } from '@/pages/battle/battleResultData'

type RankedPlayer = BattleResultPlayer & { rank: number }

type Props = {
  players: RankedPlayer[]
  reportedIds: string[]
  onReport: (player: RankedPlayer) => void
}

export default function FinalRankingList({ players, reportedIds, onReport }: Props) {
  return (
    <ol className="flex flex-col">
      {players.map((player) => {
        const reported = reportedIds.includes(player.id)

        return (
          <li
            key={player.id}
            className={`flex items-center gap-2.5 rounded-sm px-1.5 py-2.5 ${
              player.me ? 'bg-background-disabled' : ''
            }`}
          >
            <span className="text-content-secondary w-5 shrink-0 text-center text-[15px] leading-[22.5px] font-extrabold tracking-[-0.15px]">
              {player.rank}
              <span className="sr-only">위</span>
            </span>

            <span className="bg-content/7 flex size-8 shrink-0 items-center justify-center overflow-clip rounded-md">
              <ParticipantSmallIcon />
            </span>

            <p className="min-w-0 flex-1 truncate tracking-[-0.15px]">
              <span className="text-content text-[15px] leading-[22.5px] font-bold">
                {player.name}
              </span>
              <span className="text-content-muted text-[12.5px] leading-[18.75px] font-bold">
                {` · ${player.correct}개 정답`}
              </span>
            </p>

            <span className="text-content shrink-0 text-[15px] leading-[22.5px] font-extrabold tracking-[-0.15px]">
              {formatScore(player.score)}
            </span>

            {!player.me && (
              <span className="shrink-0 pl-1">
                <button
                  type="button"
                  onClick={() => {
                    if (!reported) onReport(player)
                  }}
                  aria-disabled={reported}
                  aria-label={reported ? `${player.name} 신고함` : `${player.name} 신고`}
                  className={`text-content-muted flex items-center justify-center rounded-sm px-1.5 py-1 text-xs leading-[18px] font-semibold ${
                    reported ? 'cursor-not-allowed' : 'hover:bg-background-subtle'
                  }`}
                >
                  {reported ? '신고함' : '신고'}
                </button>
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
