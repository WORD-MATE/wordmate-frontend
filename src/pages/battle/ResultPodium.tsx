import Podium from '@/components/podium/Podium'
import { ParticipantIcon, WinnerIcon } from '@/components/icons/WordmateIcons'
import { formatScore, type BattleResultPlayer } from '@/pages/battle/battleResultData'

type RankedPlayer = BattleResultPlayer & { rank: number }

export default function ResultPodium({ players }: { players: RankedPlayer[] }) {
  return (
    <Podium
      label="상위 3명"
      variant="battle"
      entries={players.map((player) => ({
        id: player.id,
        rank: player.rank,
        avatar: player.rank === 1 ? <WinnerIcon /> : <ParticipantIcon />,
        lines: (
          <>
            <span className="text-content max-w-full truncate pt-1.5 text-center text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
              {player.name}
            </span>
            <span className="text-content-secondary text-center text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
              {formatScore(player.score)}
            </span>
          </>
        ),
      }))}
    />
  )
}
