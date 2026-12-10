import { useId, useState } from 'react'
import FilterChip from '@/components/controls/FilterChip'
import {
  AdminPageHeader,
  AdminTag,
  DetailPanel,
  Divider,
  DoneNote,
  InboxItem,
  InboxList,
  LengthCounter,
  Quote,
} from '@/pages/admin/AdminUi'
import {
  ADMIN_NOW,
  adminInquiries,
  LIMITS,
  shortDate,
  adminInquiryTypeLabel,
  relativeTime,
  type AdminInquiry,
} from '@/pages/admin/adminData'
import {
  buttonClass,
  fieldLabelClass,
  inboxClass,
  noteTextClass,
  textareaClassFor,
} from '@/pages/admin/adminStyles'
import { useAdminToast } from '@/pages/admin/adminToast'

type InquiryFilter = 'OPEN' | 'ALL'

type InquiryDetailProps = { inquiry: AdminInquiry; onAnswer: (answer: string) => void }

function InquiryDetail({ inquiry, onAnswer }: InquiryDetailProps) {
  const answerId = useId()
  const [answer, setAnswer] = useState('')
  const waiting = inquiry.status === 'RECEIVED'

  return (
    <DetailPanel
      label="문의 상세"
      eyebrow={`${adminInquiryTypeLabel[inquiry.type]} · ${inquiry.user} · ${relativeTime(inquiry.createdAt)}`}
      title={inquiry.title}
      tag={
        <AdminTag tone={waiting ? 'accent' : 'default'}>
          {waiting ? '답변 대기' : '답변 완료'}
        </AdminTag>
      }
    >
      <Quote>{inquiry.body}</Quote>
      <p className={noteTextClass}>Chrome · Windows</p>

      <Divider />

      {waiting ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor={answerId} className={fieldLabelClass}>
              답변
            </label>
            <textarea
              id={answerId}
              maxLength={LIMITS.body}
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              placeholder="사용자에게 보낼 답변"
              className={textareaClassFor('min-h-35')}
            />
            <LengthCounter length={answer.length} max={LIMITS.body} />
          </div>
          <div>
            <button
              type="button"
              disabled={!answer.trim()}
              onClick={() => onAnswer(answer.trim())}
              className={buttonClass('primary')}
            >
              답변 보내기
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {inquiry.answer && <Quote>{inquiry.answer.body}</Quote>}
          <DoneNote>
            {inquiry.answer ? `${shortDate(inquiry.answer.answeredAt)} 답변 완료` : '답변 완료'}
          </DoneNote>
        </div>
      )}
    </DetailPanel>
  )
}

export default function AdminInquiriesPage() {
  const showToast = useAdminToast()
  const [items, setItems] = useState<AdminInquiry[]>(adminInquiries)
  const [filter, setFilter] = useState<InquiryFilter>('OPEN')
  const [selectedId, setSelectedId] = useState(adminInquiries[0].inquiryId)

  const open = items.filter((inquiry) => inquiry.status === 'RECEIVED')
  const list = filter === 'OPEN' ? open : items
  const selected = items.find((inquiry) => inquiry.inquiryId === selectedId)

  const answer = (body: string) => {
    setItems((prev) =>
      prev.map((inquiry) =>
        inquiry.inquiryId === selectedId
          ? { ...inquiry, status: 'ANSWERED', answer: { body, answeredAt: ADMIN_NOW } }
          : inquiry,
      ),
    )
    showToast('답변을 보냈어요')
  }

  return (
    <div>
      <AdminPageHeader title="1:1 문의" description="답변하면 사용자에게 알림이 가요" />

      <div className={inboxClass}>
        <InboxList
          label="문의 목록"
          empty={list.length === 0 ? '답변할 문의가 없어요' : undefined}
          filters={
            <>
              <FilterChip selected={filter === 'OPEN'} onClick={() => setFilter('OPEN')}>
                답변 대기 <span className="tabular-nums">{open.length}</span>
              </FilterChip>
              <FilterChip selected={filter === 'ALL'} onClick={() => setFilter('ALL')}>
                전체 <span className="tabular-nums">{items.length}</span>
              </FilterChip>
            </>
          }
        >
          {list.map((inquiry) => (
            <InboxItem
              key={inquiry.inquiryId}
              selected={inquiry.inquiryId === selectedId}
              onSelect={() => setSelectedId(inquiry.inquiryId)}
              pendingLabel={inquiry.status === 'RECEIVED' ? '답변 대기' : undefined}
              category={adminInquiryTypeLabel[inquiry.type]}
              when={relativeTime(inquiry.createdAt)}
              title={inquiry.title}
              meta={inquiry.user}
            />
          ))}
        </InboxList>

        {selected && (
          <InquiryDetail
            key={`${selected.inquiryId}-${selected.status}`}
            inquiry={selected}
            onAnswer={answer}
          />
        )}
      </div>
    </div>
  )
}
