import DailySidebar from '@/pages/daily/DailySidebar'
import SentenceCard from '@/pages/daily/SentenceCard'
import VocabularyCarousel from '@/pages/daily/VocabularyCarousel'

export default function DailySentencePage() {
  return (
    <div className="flex flex-col">
      <h1 className="text-content text-[28px] leading-[42px] font-extrabold tracking-[-0.84px]">
        오늘의 문장
      </h1>

      <div className="desktop:grid-cols-[1fr_360px] grid grid-cols-1 gap-x-3 gap-y-8 pt-6">
        <div className="flex min-w-0 flex-col gap-10">
          <SentenceCard />
          <VocabularyCarousel />
        </div>

        <div className="desktop:sticky desktop:top-22 desktop:order-none desktop:self-start order-first">
          <DailySidebar />
        </div>
      </div>
    </div>
  )
}
