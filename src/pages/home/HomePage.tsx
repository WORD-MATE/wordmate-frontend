import { getHome } from '@/api/home'
import { MAX_PAGE_SIZE } from '@/api/types'
import { getMe } from '@/api/users'
import { getWrongNotes } from '@/api/wrongNotes'
import { useApiQuery } from '@/hooks/useApiQuery'
import ContinueLearning from '@/pages/home/ContinueLearning'
import DailyMissions from '@/pages/home/DailyMissions'
import DailySentenceCard from '@/pages/home/DailySentenceCard'
import HeroCard from '@/pages/home/HeroCard'
import LevelProgressCard from '@/pages/home/LevelProgressCard'
import MyRankingCard from '@/pages/home/MyRankingCard'
import TodayTasks from '@/pages/home/TodayTasks'
import TodayStatusTiles from '@/pages/home/TodayStatusTiles'

const DEFAULT_GOAL_WORD_COUNT = 10

export default function HomePage() {
  const home = useApiQuery('home', getHome)
  const me = useApiQuery('me', getMe)
  const wrongNotes = useApiQuery('wrong-notes/home', () =>
    getWrongNotes({ status: 'ACTIVE', size: MAX_PAGE_SIZE }),
  )

  const level = me.data?.level ?? null
  const streakDays = home.data?.streak?.current ?? 0
  const reviewDueCount = home.data?.review?.dueCount ?? 0
  const recommendedPack = home.data?.recommendedPacks[0] ?? null

  if (home.error) {
    return (
      <div className="flex flex-col items-center gap-4 py-20">
        <p role="status" className="text-content text-base leading-6 font-bold">
          홈 정보를 불러오지 못했어요
        </p>
        <button
          type="button"
          onClick={home.reload}
          className="bg-background-subtle text-content flex h-12 items-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold"
        >
          다시 시도
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-7 lg:max-w-none">
      <HeroCard
        userName={me.data?.name ?? ''}
        streakDays={streakDays}
        goalWordCount={reviewDueCount > 0 ? reviewDueCount : DEFAULT_GOAL_WORD_COUNT}
      />

      <div className="flex flex-col gap-7 lg:hidden">
        <div className="-mt-5">
          <TodayStatusTiles
            streakDays={streakDays}
            level={level?.level ?? 0}
            tier={level?.tier ?? ''}
            levelProgressPercent={
              level && level.nextLevelXp
                ? Math.min(100, Math.round((level.currentLevelXp / level.nextLevelXp) * 100))
                : 0
            }
          />
        </div>
        <TodayTasks
          reviewDueCount={reviewDueCount}
          wrongNoteCount={wrongNotes.data?.items.length ?? 0}
          reviewPackId={recommendedPack?.packId ?? null}
        />
        <ContinueLearning
          continueStudy={home.data?.continueStudy ?? null}
          recommendedPack={recommendedPack}
        />
        <DailySentenceCard morning={home.data?.morning ?? null} />
        <DailyMissions />
        <MyRankingCard
          myRank={home.data?.myWeeklyRank ?? null}
          myUserId={me.data?.userId ?? null}
        />
      </div>

      <div className="hidden grid-cols-1 gap-x-3 gap-y-8 lg:grid lg:grid-cols-[minmax(0,1fr)_360px]">
        <DailySentenceCard morning={home.data?.morning ?? null} />
        <MyRankingCard
          myRank={home.data?.myWeeklyRank ?? null}
          myUserId={me.data?.userId ?? null}
        />

        <div className="flex flex-col gap-8">
          <TodayTasks
            reviewDueCount={reviewDueCount}
            wrongNoteCount={wrongNotes.data?.items.length ?? 0}
            reviewPackId={recommendedPack?.packId ?? null}
          />
          <ContinueLearning
            continueStudy={home.data?.continueStudy ?? null}
            recommendedPack={recommendedPack}
          />
          <DailyMissions />
        </div>

        <div>
          <LevelProgressCard level={level} />
        </div>
      </div>
    </div>
  )
}
