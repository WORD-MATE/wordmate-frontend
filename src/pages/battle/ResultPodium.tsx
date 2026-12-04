import { ParticipantIcon, WinnerIcon } from '@/components/icons/WordmateIcons'
import { formatScore, type BattleResultPlayer } from '@/pages/battle/battleResultData'

type RankedPlayer = BattleResultPlayer & { rank: number }

const blockHeight: Record<number, string> = {
  1: 'h-24',
  2: 'h-[68px]',
  3: 'h-12',
}

function PodiumColumn({ player }: { player: RankedPlayer }) {
  const first = player.rank === 1

  return (
    <li className="flex flex-col items-center gap-1 self-end">
      <span
        className={`bg-content/7 flex items-center justify-center overflow-clip rounded-md ${
          first ? 'size-16' : 'size-[52px]'
        }`}
      >
        {first ? <WinnerIcon /> : <ParticipantIcon />}
      </span>

      <span className="text-content max-w-full truncate pt-1.5 text-center text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
        {player.name}
      </span>
      <span className="text-content-secondary text-center text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
        {formatScore(player.score)}
      </span>

      <span
        className={`mt-2 flex w-full items-center justify-center rounded-t-sm text-[22px] leading-[33px] font-extrabold tracking-[-0.15px] ${blockHeight[player.rank]} ${
          first ? 'bg-brand text-content-on-accent' : 'bg-background-subtle text-content-muted'
        }`}
      >
        {player.rank}
        <span className="sr-only">위</span>
      </span>
    </li>
  )
}

export default function ResultPodium({ players }: { players: RankedPlayer[] }) {
  const top = players.slice(0, 3)
  const order = [2, 1, 3]
    .map((rank) => top.find((player) => player.rank === rank))
    .filter((player): player is RankedPlayer => Boolean(player))

  return (
    <ol aria-label="상위 3명" className="grid h-[228px] grid-cols-[1fr_1.15fr_1fr] items-end gap-2">
      {order.map((player) => (
        <PodiumColumn key={player.id} player={player} />
      ))}
    </ol>
  )
}
