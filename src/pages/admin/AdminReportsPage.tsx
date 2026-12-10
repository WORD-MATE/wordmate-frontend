import { useId, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import AdminIcon from '@/pages/admin/AdminIcon'
import FilterChip from '@/components/controls/FilterChip'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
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
  ChoiceGroup,
  DetailPanel,
  Divider,
  DoneNote,
  InboxItem,
  InboxList,
  KeyValueList,
  LengthCounter,
  Quote,
} from '@/pages/admin/AdminUi'
import {
  ADMIN_NOW,
  LIMITS,
  relativeTime,
  reportReasonLabel,
  reportStatusLabel,
  reports as initialReports,
  reportTargetLabel,
  shortDate,
  suspiciousUsers,
  type Report,
  type ReportResolution,
  type ReportResult,
  type ReportStatus,
  type Sanction,
  type SuspiciousUser,
} from '@/pages/admin/adminData'
import {
  buttonClass,
  fieldLabelClass,
  inboxClass,
  textareaClass,
  textLinkClass,
} from '@/pages/admin/adminStyles'
import { useAdminToast } from '@/pages/admin/adminToast'
import { adminUserDetailPath } from '@/routes/paths'

type ReportsTab = 'reports' | 'suspicious'
type ReportFilter = 'OPEN' | 'ALL' | ReportStatus
type ResolveInput = Omit<ReportResolution, 'resolvedAt'>

const filters: ReportFilter[] = ['OPEN', 'ALL', 'RECEIVED', 'IN_REVIEW', 'RESOLVED']

const filterLabel = (filter: ReportFilter) =>
  filter === 'OPEN' ? '처리 전' : filter === 'ALL' ? '전체' : reportStatusLabel[filter]

const resultOptions: { id: ReportResult; label: string }[] = [
  { id: 'DISMISSED', label: '무혐의' },
  { id: 'WARNING', label: '경고' },
  { id: 'SANCTIONED', label: '제재' },
]

const sanctionOptions: { id: Sanction; label: string }[] = [
  { id: 'XP_REVOKE', label: '점수 회수' },
  { id: 'SUSPEND', label: '일시 정지' },
  { id: 'BAN', label: '영구 정지' },
]

const statusTone = (status: ReportStatus) => (status === 'IN_REVIEW' ? 'accent' : 'default')

const resultLabel = (resolution: ReportResolution) => {
  const base = resultOptions.find((option) => option.id === resolution.result)?.label ?? ''
  if (resolution.result !== 'SANCTIONED' || !resolution.sanction) return base
  const sanction = sanctionOptions.find((option) => option.id === resolution.sanction)?.label
  return sanction ? `${base} · ${sanction}` : base
}

function ResolveForm({ onResolve }: { onResolve: (resolution: ResolveInput) => void }) {
  const memoId = useId()
  const [result, setResult] = useState<ReportResult | null>(null)
  const [sanction, setSanction] = useState<Sanction>('SUSPEND')
  const [memo, setMemo] = useState('')

  return (
    <div className="flex flex-col gap-4">
      <ChoiceGroup label="처리 결과" options={resultOptions} value={result} onChange={setResult} />
      {result === 'SANCTIONED' && (
        <ChoiceGroup
          label="제재 단계"
          options={sanctionOptions}
          value={sanction}
          onChange={setSanction}
        />
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor={memoId} className={fieldLabelClass}>
          판단 메모
        </label>
        <textarea
          id={memoId}
          maxLength={LIMITS.memo}
          value={memo}
          onChange={(event) => setMemo(event.target.value)}
          placeholder="판단 근거를 남겨 주세요 (필수)"
          className={textareaClass}
        />
        <LengthCounter length={memo.length} max={LIMITS.memo} />
      </div>
      <div>
        <button
          type="button"
          disabled={!result || !memo.trim()}
          onClick={() => {
            if (!result) return
            onResolve({
              result,
              sanction: result === 'SANCTIONED' ? sanction : undefined,
              memo: memo.trim(),
            })
          }}
          className={buttonClass('primary')}
        >
          처리 완료
        </button>
      </div>
    </div>
  )
}

function ReportDetail({
  report,
  onResolve,
}: {
  report: Report
  onResolve: (resolution: ResolveInput) => void
}) {
  return (
    <DetailPanel
      label="신고 상세"
      eyebrow={`${reportTargetLabel[report.targetType]} · ${reportReasonLabel[report.reason]} · ${relativeTime(report.receivedAt)}`}
      title={report.targetName}
      selectionKey={report.reportGroupId}
      tag={<AdminTag tone={statusTone(report.status)}>{reportStatusLabel[report.status]}</AdminTag>}
    >
      <Quote>{report.detail}</Quote>

      <KeyValueList
        items={[
          { label: '묶인 신고', value: `같은 대상 ${report.count}건` },
          { label: '과거 제재', value: '1회' },
          { label: '신고자', value: '공개하지 않아요' },
        ]}
      />

      {report.targetType === 'USER' && (
        <Link to={adminUserDetailPath(report.targetId)} className={`${textLinkClass} self-start`}>
          사용자 프로필·이력 보기
          <AdminIcon name="chevronRight" size={14} />
        </Link>
      )}

      <Divider />

      {report.status === 'RESOLVED' ? (
        <div className="flex flex-col gap-3">
          {report.resolution && (
            <>
              <KeyValueList
                items={[
                  { label: '처리 결과', value: resultLabel(report.resolution) },
                  {
                    label: '처리 일시',
                    value: (
                      <span className="tabular-nums">
                        {shortDate(report.resolution.resolvedAt)}
                      </span>
                    ),
                  },
                ]}
              />
              <Quote>{report.resolution.memo}</Quote>
            </>
          )}
          <DoneNote>처리 완료 · 결과를 바꾸면 이력이 남아요</DoneNote>
        </div>
      ) : (
        <ResolveForm key={report.reportGroupId} onResolve={onResolve} />
      )}
    </DetailPanel>
  )
}

function SuspiciousSection() {
  const showToast = useAdminToast()
  const reasonId = useId()
  const [target, setTarget] = useState<SuspiciousUser | null>(null)
  const [sanction, setSanction] = useState<Sanction>('SUSPEND')
  const [reason, setReason] = useState('')

  const openSanction = (user: SuspiciousUser) => {
    setTarget(user)
    setSanction('SUSPEND')
    setReason('')
  }

  return (
    <AdminSection
      flush
      title="부정 의심"
      count={suspiciousUsers.length}
      description="정답 속도·반복 대결·점수 증가 패턴으로 표시된 사용자"
    >
      <AdminTable label="부정 의심 사용자">
        <AdminTableHead>
          <HeadCell>사용자</HeadCell>
          <HeadCell>감지 사유</HeadCell>
          <HeadCell>의심 점수</HeadCell>
          <HeadCell numeric>감지일</HeadCell>
          <HeadCell shrink>
            <span className="sr-only">동작</span>
          </HeadCell>
        </AdminTableHead>
        <AdminTableBody>
          {suspiciousUsers.map((user) => (
            <AdminTableRow key={user.userId}>
              <Cell>
                <Link
                  to={adminUserDetailPath(user.userId)}
                  className="font-semibold hover:underline"
                >
                  {user.name}
                </Link>
              </Cell>
              <Cell label="사유">{user.reason}</Cell>
              <Cell label="점수">
                <span className="inline-flex items-center gap-2">
                  <span className="bg-background-disabled h-1 w-16 overflow-hidden rounded-xs">
                    <span
                      className={`block h-full ${user.score >= 80 ? 'bg-error' : 'bg-content-secondary'}`}
                      style={{ width: `${user.score}%` }}
                    />
                  </span>
                  <b className="w-6 text-right font-semibold tabular-nums">{user.score}</b>
                </span>
              </Cell>
              <Cell label="감지일" numeric muted>
                {shortDate(user.detectedAt)}
              </Cell>
              <Cell shrink>
                <button
                  type="button"
                  aria-label={`${user.name} (${user.reason}) 제재하기`}
                  onClick={() => openSanction(user)}
                  className={buttonClass('secondary', 'sm')}
                >
                  제재하기
                </button>
              </Cell>
            </AdminTableRow>
          ))}
        </AdminTableBody>
      </AdminTable>

      {target && (
        <AdminDialog
          title={`${target.name} 제재`}
          description={target.reason}
          confirmLabel="적용"
          confirmVariant="danger"
          confirmDisabled={!reason.trim()}
          onClose={() => setTarget(null)}
          onConfirm={() => {
            setTarget(null)
            showToast('제재를 적용하고 사용자에게 알렸어요')
          }}
        >
          <div className="flex flex-col gap-4">
            <ChoiceGroup
              label="제재 단계"
              options={[{ id: 'WARNING', label: '경고' }, ...sanctionOptions]}
              value={sanction}
              onChange={setSanction}
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor={reasonId} className={fieldLabelClass}>
                사유 (사용자에게 안내돼요)
              </label>
              <textarea
                id={reasonId}
                maxLength={LIMITS.memo}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                className={textareaClass}
              />
              <LengthCounter length={reason.length} max={LIMITS.memo} />
            </div>
          </div>
        </AdminDialog>
      )}
    </AdminSection>
  )
}

export default function AdminReportsPage() {
  const showToast = useAdminToast()
  const [params, setParams] = useSearchParams()
  const tab: ReportsTab = params.get('tab') === 'suspicious' ? 'suspicious' : 'reports'
  const [items, setItems] = useState<Report[]>(initialReports)
  const [filter, setFilter] = useState<ReportFilter>('OPEN')
  const [selectedId, setSelectedId] = useState(initialReports[0].reportGroupId)

  const open = items.filter((report) => report.status !== 'RESOLVED')
  const list =
    filter === 'ALL'
      ? items
      : filter === 'OPEN'
        ? open
        : items.filter((report) => report.status === filter)
  const selected = items.find((report) => report.reportGroupId === selectedId)

  const tabOptions = [
    { id: 'reports' as const, label: `신고 ${open.length}` },
    { id: 'suspicious' as const, label: `부정 의심 ${suspiciousUsers.length}` },
  ]

  const resolve = (input: ResolveInput) => {
    setItems((prev) =>
      prev.map((report) =>
        report.reportGroupId === selectedId
          ? { ...report, status: 'RESOLVED', resolution: { ...input, resolvedAt: ADMIN_NOW } }
          : report,
      ),
    )
    showToast('신고를 처리했어요')
  }

  return (
    <div>
      <AdminPageHeader
        title="신고·제재"
        description="신고나 자동 감지만으로는 제재하지 않아요 · 확인한 뒤 단계를 골라 적용"
      />

      <div className="pb-6">
        <SegmentedTabs
          label="신고·제재 보기"
          options={tabOptions}
          value={tab}
          onChange={(next) =>
            setParams((prev) => {
              const nextParams = new URLSearchParams(prev)
              if (next === 'suspicious') nextParams.set('tab', 'suspicious')
              else nextParams.delete('tab')
              return nextParams
            })
          }
        />
      </div>

      {tab === 'reports' ? (
        <div className={inboxClass}>
          <InboxList
            label="신고 목록"
            empty={list.length === 0 ? '해당하는 신고가 없어요' : undefined}
            filters={filters.map((value) => (
              <FilterChip key={value} selected={filter === value} onClick={() => setFilter(value)}>
                {filterLabel(value)}
              </FilterChip>
            ))}
          >
            {list.map((report) => (
              <InboxItem
                key={report.reportGroupId}
                selected={report.reportGroupId === selectedId}
                onSelect={() => setSelectedId(report.reportGroupId)}
                pendingLabel={report.status === 'RECEIVED' ? '새 신고' : undefined}
                category={`${reportTargetLabel[report.targetType]} · ${reportReasonLabel[report.reason]}`}
                when={relativeTime(report.receivedAt)}
                title={report.targetName}
                meta={`신고 ${report.count}건 · ${reportStatusLabel[report.status]}`}
              />
            ))}
          </InboxList>

          {selected && <ReportDetail report={selected} onResolve={resolve} />}
        </div>
      ) : (
        <SuspiciousSection />
      )}
    </div>
  )
}
