import { getTodayMorning } from '@/api/morning'
import { useApiQuery } from '@/hooks/useApiQuery'
import DailySidebar from '@/pages/daily/DailySidebar'
import SentenceCard from '@/pages/daily/SentenceCard'
import VocabularyCarousel from '@/pages/daily/VocabularyCarousel'

export default function DailySentencePage() {
  const morningQuery = useApiQuery('morning/today', getTodayMorning)
  const morning = morningQuery.data

  return (
    <div className="flex flex-col">
      <h1 className="text-content text-[28px] leading-[42px] font-extrabold tracking-[-0.84px]">
        오늘의 문장
      </h1>

      {morningQuery.loading ? (
        <p role="status" className="text-content-muted py-20 text-center text-sm">
          오늘의 문장을 불러오고 있어요
        </p>
      ) : morning === null ? (
        <div className="flex flex-col items-center gap-3 py-20">
          <p role="status" className="text-content-muted text-sm">
            오늘의 문장을 불러오지 못했어요
          </p>
          <button
            type="button"
            onClick={morningQuery.reload}
            className="bg-background-subtle text-content hover:bg-background-disabled h-10 rounded-md px-4 text-sm font-bold"
          >
            다시 시도
          </button>
        </div>
      ) : (
        <div className="desktop:grid-cols-[1fr_360px] grid grid-cols-1 gap-x-3 gap-y-8 pt-6">
          <div className="flex min-w-0 flex-col gap-10">
            <SentenceCard morning={morning} />
            <VocabularyCarousel keywords={morning.keywords} />
          </div>

          <div className="desktop:sticky desktop:top-22 desktop:order-none desktop:self-start order-first">
            <DailySidebar morning={morning} />
          </div>
        </div>
      )}
    </div>
  )
}
