import { PodiumAvatarIcon, PodiumAvatarLargeIcon } from '@/components/icons/WordmateIcons'
import { classroomLabel, formatXp, type RankedStudent } from '@/pages/ranking/rankingData'

const blockHeight: Record<number, string> = {
  1: 'h-28',
  2: 'h-20',
  3: 'h-14',
}

function PodiumColumn({ student }: { student: RankedStudent }) {
  const first = student.rank === 1

  return (
    <li className="flex min-w-0 flex-col items-center gap-1 self-end">
      <span
        className={`bg-content/7 flex items-center justify-center overflow-clip rounded-md ${
          first ? 'size-18' : 'size-14'
        }`}
      >
        {first ? <PodiumAvatarLargeIcon /> : <PodiumAvatarIcon />}
      </span>

      <span className="text-content max-w-full truncate pt-1.5 text-center text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
        {student.name}
      </span>
      <span className="text-content-muted max-w-full truncate text-center text-xs leading-[18px] tracking-[-0.15px]">
        {classroomLabel(student)}
      </span>
      <span className="text-content-secondary text-center text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
        {formatXp(student.xp)} XP
      </span>

      <span
        className={`mt-3 flex w-full items-center justify-center rounded-t-sm text-[26px] leading-[39px] font-extrabold tracking-[-0.15px] ${blockHeight[student.rank]} ${
          first ? 'bg-brand text-content-on-accent' : 'bg-background-disabled text-content-muted'
        }`}
      >
        {student.rank}
        <span className="sr-only">위</span>
      </span>
    </li>
  )
}

export default function RankingPodium({ students }: { students: RankedStudent[] }) {
  const top = students.slice(0, 3)
  const order = [2, 1, 3]
    .map((rank) => top.find((student) => student.rank === rank))
    .filter((student): student is RankedStudent => Boolean(student))

  return (
    <ol
      aria-label="상위 3명"
      className="bg-background-card grid grid-cols-[1fr_1.15fr_1fr] items-end gap-3 overflow-clip rounded-lg px-6 pt-7"
    >
      {order.map((student) => (
        <PodiumColumn key={student.id} student={student} />
      ))}
    </ol>
  )
}
