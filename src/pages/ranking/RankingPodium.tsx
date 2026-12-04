import Podium from '@/components/podium/Podium'
import { PodiumAvatarIcon, PodiumAvatarLargeIcon } from '@/components/icons/WordmateIcons'
import { classroomLabel, formatXp, type RankedStudent } from '@/pages/ranking/rankingData'

export default function RankingPodium({ students }: { students: RankedStudent[] }) {
  return (
    <Podium
      label="상위 3명"
      variant="ranking"
      entries={students.map((student) => ({
        id: student.id,
        rank: student.rank,
        avatar: student.rank === 1 ? <PodiumAvatarLargeIcon /> : <PodiumAvatarIcon />,
        lines: (
          <>
            <span className="text-content max-w-full truncate pt-1.5 text-center text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
              {student.name}
            </span>
            <span className="text-content-muted max-w-full truncate text-center text-xs leading-[18px] tracking-[-0.15px]">
              {classroomLabel(student)}
            </span>
            <span className="text-content-secondary text-center text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
              {formatXp(student.xp)} XP
            </span>
          </>
        ),
      }))}
    />
  )
}
