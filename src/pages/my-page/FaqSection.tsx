import { useState } from 'react'
import FilterChip from '@/components/controls/FilterChip'
import { ArrowRightAlt2Icon, ChevronDown18Icon } from '@/components/icons/WordmateIcons'
import { getFaqs } from '@/api/support'
import { useApiQuery } from '@/hooks/useApiQuery'
import { faqCategoryOptions, toFaqItem, type FaqCategory } from '@/pages/my-page/supportData'

export default function FaqSection({ onAskQuestion }: { onAskQuestion: () => void }) {
  const [category, setCategory] = useState<'all' | FaqCategory>('all')
  const [openId, setOpenId] = useState<string | null>(null)

  const query = useApiQuery('faqs', () => getFaqs())
  const faqItems = (query.data ?? []).map(toFaqItem)

  const visible =
    category === 'all' ? faqItems : faqItems.filter((item) => item.category === category)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-1.5">
        {faqCategoryOptions.map((option) => (
          <FilterChip
            key={option.id}
            selected={category === option.id}
            onClick={() => setCategory(option.id)}
          >
            {option.label}
          </FilterChip>
        ))}
      </div>

      {query.loading ? (
        <p className="text-content-muted text-sm leading-[21px]">질문을 불러오고 있어요</p>
      ) : visible.length === 0 ? (
        <p className="bg-background-card text-content-secondary rounded-lg px-4 py-10 text-center text-sm leading-[21px]">
          이 분류에는 질문이 없어요.
        </p>
      ) : (
        <ul aria-label="자주 묻는 질문" className="bg-background-card flex flex-col rounded-lg p-1">
          {visible.map((item) => {
            const open = item.id === openId

            return (
              <li key={item.id} className="border-border-default border-t first:border-t-0">
                <h3>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : item.id)}
                    className="hover:bg-background-subtle flex w-full items-center gap-3 rounded-md px-3.5 py-4 text-left"
                  >
                    <span className="text-content-muted shrink-0 text-[15px] leading-[22.5px] font-extrabold">
                      Q
                    </span>
                    <span className="text-content min-w-0 flex-1 text-[15px] leading-[22.5px] font-bold">
                      {item.question}
                    </span>
                    <span
                      className={`shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
                        open ? 'rotate-180' : ''
                      }`}
                    >
                      <ChevronDown18Icon />
                    </span>
                  </button>
                </h3>

                {open && (
                  <p className="text-content-secondary px-3.5 pb-4 pl-[38px] text-sm leading-[23.8px] tracking-[-0.15px]">
                    {item.answer}
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <p className="flex items-center gap-2">
        <span className="text-content-secondary text-sm leading-[21px] tracking-[-0.15px]">
          찾는 답이 없나요?
        </span>
        <button
          type="button"
          onClick={onAskQuestion}
          className="text-content flex items-center gap-0.5 text-[13px] leading-[19.5px] font-semibold"
        >
          1:1 문의하기
          <ArrowRightAlt2Icon />
        </button>
      </p>
    </div>
  )
}
