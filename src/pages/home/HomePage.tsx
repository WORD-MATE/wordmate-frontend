import { useHome } from '@/hooks/queries'
import { useAuth } from '@/lib/useAuth'
import ContinueLearning from '@/pages/home/ContinueLearning'
import DailyMissions from '@/pages/home/DailyMissions'
import DailySentenceCard from '@/pages/home/DailySentenceCard'
import HeroCard from '@/pages/home/HeroCard'
import LevelProgressCard from '@/pages/home/LevelProgressCard'
import MyRankingCard from '@/pages/home/MyRankingCard'
import TodayTasks from '@/pages/home/TodayTasks'
import TodayStatusTiles from '@/pages/home/TodayStatusTiles'

export default function HomePage() {
  const { user } = useAuth()
  const { data: home, isLoading, error, refetch } = useHome()

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <div className="border-brand size-8 animate-spin rounded-full border-4 border-t-transparent" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 py-20">
        <p role="status" className="text-content-muted text-center text-sm">
          홈 데이터를 불러오지 못했어요
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="bg-background-subtle text-content hover:bg-background-disabled h-10 rounded-md px-4 text-sm font-bold"
        >
          다시 시도
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-7 lg:max-w-none">
      <HeroCard userName={user?.name} streak={home?.streak?.current} />

      <div className="flex flex-col gap-7 lg:hidden">
        <div className="-mt-5">
          <TodayStatusTiles streak={home?.streak} level={user?.level} />
        </div>
        <TodayTasks review={home?.review} />
        {home?.continueStudy && <ContinueLearning study={home.continueStudy} />}
        {home?.morning && <DailySentenceCard morning={home.morning} />}
        <DailyMissions missions={home?.missions} />
        {home?.myWeeklyRank && <MyRankingCard rank={home.myWeeklyRank} />}
      </div>

      <div className="hidden grid-cols-1 gap-x-3 gap-y-8 lg:grid lg:grid-cols-[minmax(0,1fr)_360px]">
        {home?.morning && <DailySentenceCard morning={home.morning} />}
        {home?.myWeeklyRank && <MyRankingCard rank={home.myWeeklyRank} />}

        <div className="flex flex-col gap-8">
          <TodayTasks review={home?.review} />
          {home?.continueStudy && <ContinueLearning study={home.continueStudy} />}
          <DailyMissions missions={home?.missions} />
        </div>

        <div>
          <LevelProgressCard level={user?.level} />
        </div>
      </div>
    </div>
  )
}
