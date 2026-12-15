import { useState } from 'react'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import { AnswerIcon, ChevronDown18Icon, PlusIcon } from '@/components/icons/WordmateIcons'
import PageTitle from '@/components/layout/PageTitle'
import FaqSection from '@/pages/my-page/FaqSection'
import InquiryForm from '@/pages/my-page/InquiryForm'
import { createInquiry, getInquiries, getInquiry } from '@/api/support'
import { useApiMutation } from '@/hooks/useApiMutation'
import { useApiQuery } from '@/hooks/useApiQuery'
import {
  apiInquiryType,
  inquiryStatusLabel,
  inquiryTypeLabel,
  toInquiry,
  toInquiryBody,
  type Inquiry,
} from '@/pages/my-page/supportData'
import { paths } from '@/routes/paths'

type SupportTab = 'faq' | 'inquiry'

const newIdempotencyKey = () => window.crypto.randomUUID()

function InquiryCard({ inquiry }: { inquiry: Inquiry }) {
  const [open, setOpen] = useState(false)
  const answered = inquiry.answered

  const detail = useApiQuery(
    open ? `inquiries/${inquiry.id}` : `inquiries/${inquiry.id}/closed`,
    () => (open ? getInquiry(inquiry.id).then(toInquiryBody) : Promise.resolve(null)),
  )

  return (
    <li className="border-border-default border-t first:border-t-0">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="hover:bg-background-subtle flex w-full items-center gap-3 rounded-md px-3.5 py-4 text-left"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="bg-background-disabled text-content-secondary flex h-[22px] items-center rounded-xs px-[7px] text-xs leading-[18px] font-semibold">
              {inquiryTypeLabel[inquiry.type]}
            </span>
            <span
              className={`flex h-[22px] items-center rounded-xs px-[7px] text-xs leading-[18px] font-semibold ${
                answered
                  ? 'bg-brand text-content-on-accent'
                  : 'bg-background-disabled text-content-secondary'
              }`}
            >
              {inquiryStatusLabel(inquiry)}
            </span>
          </span>

          <span className="text-content truncate text-[15px] leading-[22.5px] font-bold">
            {inquiry.title}
          </span>
          <span className="text-content-muted text-xs leading-[18px]">{inquiry.date}</span>
        </span>

        <span
          className={`shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
            open ? 'rotate-180' : ''
          }`}
        >
          <ChevronDown18Icon />
        </span>
      </button>

      {open && (
        <div className="flex flex-col gap-3 px-3.5 pb-4.5">
          {detail.loading && (
            <p className="text-content-muted text-sm leading-[21px]">문의를 불러오고 있어요</p>
          )}

          {detail.data && (
            <p className="text-content-secondary text-sm leading-[23.8px] tracking-[-0.15px]">
              {detail.data.body}
            </p>
          )}

          {detail.data?.reply && (
            <div className="bg-background flex items-start gap-3 rounded-md p-4">
              <span className="bg-brand flex size-8 shrink-0 items-center justify-center rounded-sm">
                <AnswerIcon />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-baseline gap-2">
                  <span className="text-content text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
                    WORD MATE 답변
                  </span>
                  <span className="text-content-muted text-xs leading-[18px] font-medium tracking-[-0.15px]">
                    {detail.data.reply.date}
                  </span>
                </span>
                <span className="text-content text-sm leading-[23.8px] tracking-[-0.15px]">
                  {detail.data.reply.body}
                </span>
              </span>
            </div>
          )}
        </div>
      )}
    </li>
  )
}

export default function SupportPage() {
  const [tab, setTab] = useState<SupportTab>('faq')
  const [composing, setComposing] = useState(false)
  const [idempotencyKey, setIdempotencyKey] = useState(newIdempotencyKey)

  const query = useApiQuery('inquiries', () => getInquiries({ size: 50 }))
  const submit = useApiMutation(createInquiry)

  const inquiries = (query.data?.items ?? []).map(toInquiry)

  const tabOptions = [
    { id: 'faq' as const, label: '자주 묻는 질문' },
    { id: 'inquiry' as const, label: `1:1 문의 ${inquiries.length}` },
  ]

  const startInquiry = () => {
    setTab('inquiry')
    setComposing(true)
    setIdempotencyKey(newIdempotencyKey())
  }

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col">
      <PageTitle title="FAQ · 1:1 문의" backTo={paths.myPage} backLabel="마이페이지로 돌아가기" />

      <div className="pb-5">
        <SegmentedTabs label="고객센터 보기" options={tabOptions} value={tab} onChange={setTab} />
      </div>

      {tab === 'faq' ? (
        <FaqSection onAskQuestion={startInquiry} />
      ) : composing ? (
        <InquiryForm
          onCancel={() => setComposing(false)}
          pending={submit.pending}
          error={submit.error?.message ?? null}
          onSubmit={async ({ type, title, body }) => {
            const result = await submit.run(
              { type: apiInquiryType[type], title, content: body },
              idempotencyKey,
            )

            if (result) {
              setComposing(false)
              setIdempotencyKey(newIdempotencyKey())
              query.reload()
            }
          }}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-content-secondary text-sm leading-[21px] tracking-[-0.15px]">
              보통 1~2일 안에 답변해요. 답변은 문의 내역에서 확인할 수 있어요.
            </p>
            <button
              type="button"
              onClick={() => setComposing(true)}
              className="bg-brand text-content-on-accent hover:bg-brand-strong flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold"
            >
              <PlusIcon />
              문의 작성
            </button>
          </div>

          {query.loading ? (
            <p className="text-content-muted text-sm leading-[21px]">문의 내역을 불러오고 있어요</p>
          ) : inquiries.length === 0 ? (
            <p className="bg-background-card text-content-secondary rounded-lg px-4 py-10 text-center text-sm leading-[21px]">
              아직 보낸 문의가 없어요.
            </p>
          ) : (
            <ul aria-label="문의 내역" className="bg-background-card flex flex-col rounded-lg p-1">
              {inquiries.map((inquiry) => (
                <InquiryCard key={inquiry.id} inquiry={inquiry} />
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
