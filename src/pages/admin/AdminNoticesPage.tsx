import { useId, useState } from 'react'
import AdminIcon from '@/pages/admin/AdminIcon'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import ToggleSwitch from '@/components/controls/ToggleSwitch'
import {
  AdminTable,
  AdminTableBody,
  AdminTableHead,
  AdminTableRow,
  Cell,
  HeadCell,
} from '@/pages/admin/AdminTable'
import {
  AdminDialog,
  AdminPageHeader,
  AdminSection,
  AdminTag,
  KeyValueList,
  LengthCounter,
} from '@/pages/admin/AdminUi'
import {
  adminFaqs,
  adminNotices,
  dotDate,
  LIMITS,
  policies,
  type AdminFaq,
  type AdminNotice,
} from '@/pages/admin/adminData'
import {
  buttonClass,
  emptyTextClass,
  fieldLabelClass,
  inputClass,
  noteTextClass,
  textareaClass,
} from '@/pages/admin/adminStyles'
import { useAdminToast } from '@/pages/admin/adminToast'

type Tab = 'notice' | 'faq' | 'policy'

const TODAY = '2026-11-08'

type Draft = {
  kind: 'notice' | 'faq'
  id?: string
  title: string
  body: string
  pinned: boolean
}

type EditorProps = {
  draft: Draft
  onClose: () => void
  onSave: (draft: Draft, push: boolean) => void
}

function ContentEditor({ draft, onClose, onSave }: EditorProps) {
  const baseId = useId()
  const [title, setTitle] = useState(draft.title)
  const [body, setBody] = useState(draft.body)
  const [pinned, setPinned] = useState(draft.pinned)
  const [push, setPush] = useState(false)
  const notice = draft.kind === 'notice'
  const editing = draft.id !== undefined
  const titleLabel = notice ? '제목' : '질문'
  const bodyLabel = notice ? '본문' : '답변'

  return (
    <AdminDialog
      title={`${notice ? '공지' : 'FAQ'} ${editing ? '수정' : notice ? '작성' : '추가'}`}
      confirmLabel="저장"
      confirmDisabled={!title.trim() || !body.trim()}
      onConfirm={() =>
        onSave({ ...draft, title: title.trim(), body: body.trim(), pinned }, notice && push)
      }
      onClose={onClose}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${baseId}-title`} className={fieldLabelClass}>
            {titleLabel}
          </label>
          <input
            id={`${baseId}-title`}
            className={inputClass}
            maxLength={LIMITS.shortText}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${baseId}-body`} className={fieldLabelClass}>
            {bodyLabel}
          </label>
          <textarea
            id={`${baseId}-body`}
            className={textareaClass}
            maxLength={LIMITS.body}
            value={body}
            onChange={(event) => setBody(event.target.value)}
          />
          <LengthCounter length={body.length} max={LIMITS.body} />
        </div>
        {notice && (
          <>
            <ToggleSwitch
              label="상단 고정"
              checked={pinned}
              onChange={setPinned}
              className="justify-between"
            />
            <ToggleSwitch
              label="푸시 알림 보내기"
              checked={push}
              onChange={setPush}
              className="justify-between"
            />
            {push && (
              <p className={noteTextClass}>
                저장하면 모든 사용자에게 바로 알림이 가요. 보낸 알림은 취소할 수 없어요.
              </p>
            )}
          </>
        )}
      </div>
    </AdminDialog>
  )
}

const byPinned = (a: AdminNotice, b: AdminNotice) =>
  Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt)

export default function AdminNoticesPage() {
  const showToast = useAdminToast()
  const [tab, setTab] = useState<Tab>('notice')
  const [notices, setNotices] = useState<AdminNotice[]>(adminNotices)
  const [faqs, setFaqs] = useState<AdminFaq[]>(adminFaqs)
  const [draft, setDraft] = useState<Draft | null>(null)

  const tabOptions: { id: Tab; label: string }[] = [
    { id: 'notice', label: `공지사항 ${notices.length}` },
    { id: 'faq', label: `FAQ ${faqs.length}` },
    { id: 'policy', label: `약관 버전 ${policies.length}` },
  ]

  const sortedNotices = [...notices].sort(byPinned)

  const save = (next: Draft, push: boolean) => {
    if (next.kind === 'notice') {
      setNotices((prev) =>
        next.id
          ? prev.map((notice) =>
              notice.noticeId === next.id
                ? { ...notice, title: next.title, body: next.body, pinned: next.pinned }
                : notice,
            )
          : [
              {
                noticeId: `n${Date.now()}`,
                title: next.title,
                body: next.body,
                pinned: next.pinned,
                createdAt: TODAY,
                views: 0,
              },
              ...prev,
            ],
      )
    } else {
      setFaqs((prev) =>
        next.id
          ? prev.map((faq) =>
              faq.faqId === next.id ? { ...faq, question: next.title, answer: next.body } : faq,
            )
          : [
              ...prev,
              {
                faqId: `q${Date.now()}`,
                category: '기타',
                question: next.title,
                answer: next.body,
                order: prev.length + 1,
              },
            ],
      )
    }
    setDraft(null)
    showToast(push ? '저장하고 알림을 보냈어요' : '저장했어요')
  }

  const editButton = (label: string, onClick: () => void) => (
    <button
      type="button"
      aria-label={`${label} 수정`}
      className={buttonClass('ghost', 'sm')}
      onClick={onClick}
    >
      <AdminIcon name="edit" size={16} />
      수정
    </button>
  )

  return (
    <div>
      <AdminPageHeader
        title="공지·FAQ·약관"
        actions={
          tab !== 'policy' && (
            <button
              type="button"
              className={buttonClass('primary', 'sm')}
              onClick={() => setDraft({ kind: tab, title: '', body: '', pinned: false })}
            >
              <AdminIcon name="plus" size={16} />
              {tab === 'notice' ? '공지 작성' : 'FAQ 추가'}
            </button>
          )
        }
      />

      <div className="pb-6">
        <SegmentedTabs label="관리할 콘텐츠" options={tabOptions} value={tab} onChange={setTab} />
      </div>

      {tab === 'notice' && (
        <AdminSection flush>
          <AdminTable label="공지사항">
            <AdminTableHead>
              <HeadCell>제목</HeadCell>
              <HeadCell numeric>조회</HeadCell>
              <HeadCell numeric>등록일</HeadCell>
              <HeadCell shrink>
                <span className="sr-only">동작</span>
              </HeadCell>
            </AdminTableHead>
            <AdminTableBody>
              {sortedNotices.map((notice) => (
                <AdminTableRow key={notice.noticeId}>
                  <Cell>
                    <span className="inline-flex flex-wrap items-center gap-1.5">
                      <b className="font-semibold break-all">{notice.title}</b>
                      {notice.pinned && <AdminTag>고정</AdminTag>}
                    </span>
                  </Cell>
                  <Cell numeric label="조회">
                    {notice.views.toLocaleString()}
                  </Cell>
                  <Cell numeric muted label="등록일">
                    {dotDate(notice.createdAt)}
                  </Cell>
                  <Cell shrink>
                    {editButton(notice.title, () =>
                      setDraft({
                        kind: 'notice',
                        id: notice.noticeId,
                        title: notice.title,
                        body: notice.body,
                        pinned: notice.pinned,
                      }),
                    )}
                  </Cell>
                </AdminTableRow>
              ))}
            </AdminTableBody>
          </AdminTable>
          {notices.length === 0 && <p className={emptyTextClass}>등록된 공지가 없어요</p>}
        </AdminSection>
      )}

      {tab === 'faq' && (
        <AdminSection flush>
          <AdminTable label="FAQ">
            <AdminTableHead>
              <HeadCell shrink>순서</HeadCell>
              <HeadCell>질문</HeadCell>
              <HeadCell>분류</HeadCell>
              <HeadCell shrink>
                <span className="sr-only">동작</span>
              </HeadCell>
            </AdminTableHead>
            <AdminTableBody>
              {faqs.map((faq) => (
                <AdminTableRow key={faq.faqId}>
                  <Cell shrink muted className="text-center tabular-nums max-md:text-left">
                    {faq.order}
                  </Cell>
                  <Cell>
                    <b className="font-semibold break-all">{faq.question}</b>
                  </Cell>
                  <Cell label="분류">
                    <AdminTag>{faq.category}</AdminTag>
                  </Cell>
                  <Cell shrink>
                    {editButton(faq.question, () =>
                      setDraft({
                        kind: 'faq',
                        id: faq.faqId,
                        title: faq.question,
                        body: faq.answer,
                        pinned: false,
                      }),
                    )}
                  </Cell>
                </AdminTableRow>
              ))}
            </AdminTableBody>
          </AdminTable>
          {faqs.length === 0 && <p className={emptyTextClass}>등록된 FAQ가 없어요</p>}
        </AdminSection>
      )}

      {tab === 'policy' && (
        <div className="grid gap-10 min-[900px]:grid-cols-3 min-[900px]:gap-8">
          {policies.map((policy) => (
            <AdminSection
              key={policy.name}
              title={policy.name}
              action={
                <AdminTag tone={policy.upcoming ? 'accent' : 'default'}>{policy.version}</AdminTag>
              }
            >
              <KeyValueList
                items={[
                  {
                    label: '시행',
                    value: <span className="tabular-nums">{policy.effective}</span>,
                  },
                  { label: '규칙', value: policy.rule },
                ]}
              />
              <div>
                <button
                  type="button"
                  className={buttonClass('secondary', 'sm')}
                  onClick={() => showToast('새 버전 등록 화면 (시행일·재동의 여부 지정)')}
                >
                  새 버전 등록
                </button>
              </div>
            </AdminSection>
          ))}
        </div>
      )}

      {draft && <ContentEditor draft={draft} onClose={() => setDraft(null)} onSave={save} />}
    </div>
  )
}
