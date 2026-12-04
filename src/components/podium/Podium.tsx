import type { ReactNode } from 'react'

export type PodiumEntry = {
  id: string
  rank: number
  avatar: ReactNode
  lines: ReactNode
}

export type PodiumVariant = 'ranking' | 'battle'

const styles: Record<
  PodiumVariant,
  {
    list: string
    avatar: { first: string; rest: string }
    block: { height: Record<number, string>; text: string; rest: string }
  }
> = {
  ranking: {
    list: 'bg-background-card gap-3 overflow-clip rounded-lg px-6 pt-7',
    avatar: { first: 'size-18', rest: 'size-14' },
    block: {
      height: { 1: 'h-28', 2: 'h-20', 3: 'h-14' },
      text: 'mt-3 text-[26px] leading-[39px]',
      rest: 'bg-background-disabled text-content-muted',
    },
  },
  battle: {
    list: 'h-[228px] gap-2',
    avatar: { first: 'size-16', rest: 'size-[52px]' },
    block: {
      height: { 1: 'h-24', 2: 'h-[68px]', 3: 'h-12' },
      text: 'mt-2 text-[22px] leading-[33px]',
      rest: 'bg-background-subtle text-content-muted',
    },
  },
}

export function podiumOrder<T extends { rank: number }>(entries: T[]) {
  const top = entries.slice(0, 3)
  return [2, 1, 3]
    .map((rank) => top.find((entry) => entry.rank === rank))
    .filter((entry): entry is T => Boolean(entry))
}

type PodiumProps = {
  label: string
  variant: PodiumVariant
  entries: PodiumEntry[]
}

export default function Podium({ label, variant, entries }: PodiumProps) {
  const style = styles[variant]

  return (
    <ol aria-label={label} className={`grid grid-cols-[1fr_1.15fr_1fr] items-end ${style.list}`}>
      {podiumOrder(entries).map((entry) => {
        const first = entry.rank === 1

        return (
          <li key={entry.id} className="flex min-w-0 flex-col items-center gap-1 self-end">
            <span
              className={`bg-content/7 flex items-center justify-center overflow-clip rounded-md ${
                first ? style.avatar.first : style.avatar.rest
              }`}
            >
              {entry.avatar}
            </span>

            {entry.lines}

            <span
              className={`flex w-full items-center justify-center rounded-t-sm font-extrabold tracking-[-0.15px] ${style.block.text} ${style.block.height[entry.rank]} ${
                first ? 'bg-brand text-content-on-accent' : style.block.rest
              }`}
            >
              {entry.rank}
              <span className="sr-only">위</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
