import { AvatarIcon, LiveRankingIcon } from '@/components/icons/WordmateIcons'
import { rankPlayers, type BattlePlayer } from '@/pages/battle/liveBattleData'

export default function LiveRankingCard({ players }: { players: BattlePlayer[] }) {
  return (
    <section aria-label="실시간 순위" className="bg-background-card flex flex-col rounded-lg p-4">
      <p className="flex items-center gap-1.5">
        <LiveRankingIcon />
        <span className="text-content text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
          실시간 순위
        </span>
      </p>

      <ol className="flex flex-col pt-2">
        {rankPlayers(players).map((player) => (
          <li
            key={player.id}
            className={`flex items-center gap-2.5 rounded-sm px-1.5 py-2.5 ${
              player.me ? 'bg-background-disabled' : ''
            }`}
          >
            <span className="text-content-secondary w-5 text-center text-[15px] leading-[22.5px] font-extrabold tracking-[-0.15px]">
              {player.rank}
            </span>
            <span className="bg-content/7 flex size-[30px] shrink-0 items-center justify-center overflow-clip rounded-md">
              <AvatarIcon />
            </span>
            <span className="text-content min-w-0 flex-1 truncate text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
              {player.name}
            </span>
            <span className="text-content text-[15px] leading-[22.5px] font-extrabold tracking-[-0.15px]">
              {player.score}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
