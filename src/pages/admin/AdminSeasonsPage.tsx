import { useState } from 'react'
import {
  AdminDialog,
  AdminNotice,
  AdminPageHeader,
  AdminTag,
  DetailPanel,
  Divider,
  DoneNote,
  InboxItem,
  InboxList,
} from '@/pages/admin/AdminUi'
import {
  seasonPeriodLabel,
  seasons as initialSeasons,
  seasonStatusLabel,
  seasonTopRanking,
  type Season,
  type SeasonStatus,
} from '@/pages/admin/adminData'
import AdminIcon from '@/pages/admin/AdminIcon'
import { currentUser } from '@/pages/admin/adminSession'
import { buttonClass, fieldLabelClass, inboxClass, noteTextClass } from '@/pages/admin/adminStyles'
import { useAdminToast } from '@/pages/admin/adminToast'

const statusTone: Record<SeasonStatus, 'default' | 'accent' | 'danger'> = {
  CLOSED_PENDING: 'accent',
  CONFIRMED: 'default',
  FAILED: 'danger',
}

const suspiciousIds = () =>
  new Set(seasonTopRanking.filter((entry) => entry.suspicious).map((entry) => entry.userId))

export default function AdminSeasonsPage() {
  const showToast = useAdminToast()
  const [items, setItems] = useState<Season[]>(initialSeasons)
  const [selectedId, setSelectedId] = useState(initialSeasons[0].seasonId)

  const [excludedBySeason, setExcludedBySeason] = useState<Record<string, Set<string>>>({})
  const [confirming, setConfirming] = useState(false)

  const selected = items.find((season) => season.seasonId === selectedId) ?? items[0]
  const editable = selected.status === 'CLOSED_PENDING'
  const excluded = excludedBySeason[selected.seasonId] ?? suspiciousIds()

  const ranked = seasonTopRanking.map((entry, index) => {
    const out = excluded.has(entry.userId)
    const rank = seasonTopRanking
      .slice(0, index + 1)
      .filter((other) => !excluded.has(other.userId)).length
    return { ...entry, out, rank: out ? null : rank }
  })

  const update = (status: SeasonStatus, extra: Partial<Season> = {}) =>
    setItems((prev) =>
      prev.map((season) =>
        season.seasonId === selectedId ? { ...season, ...extra, status } : season,
      ),
    )

  const confirmSeason = () => {
    const now = new Date()
    const pad = (value: number) => String(value).padStart(2, '0')
    update('CONFIRMED', {
      confirmedAt: `${pad(now.getMonth() + 1)}.${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
      confirmedBy: currentUser.name,
    })
  }

  const toggle = (userId: string) => {
    const next = new Set(excluded)
    if (next.has(userId)) next.delete(userId)
    else next.add(userId)
    setExcludedBySeason((prev) => ({ ...prev, [selected.seasonId]: next }))
  }

  return (
    <div>
      <AdminPageHeader
        title="시즌 마감"
        description="주간은 매주 월요일, 월간은 매월 1일 00:00에 자동 마감 · 확인한 뒤 확정"
      />

      <div className={inboxClass}>
        <InboxList label="시즌 목록">
          {items.map((season) => (
            <InboxItem
              key={season.seasonId}
              selected={season.seasonId === selectedId}
              onSelect={() => setSelectedId(season.seasonId)}
              pendingLabel={season.status !== 'CONFIRMED' ? '처리 필요' : undefined}
              category={`${seasonPeriodLabel[season.period]} · ${season.range}`}
              when={seasonStatusLabel[season.status]}
              title={season.label}
              meta={`참여 ${season.participants}명`}
            />
          ))}
        </InboxList>

        <DetailPanel
          label="시즌 상세"
          eyebrow={`${seasonPeriodLabel[selected.period]} · ${selected.range} · 참여 ${selected.participants}명`}
          title={selected.label}
          tag={
            <AdminTag tone={statusTone[selected.status]}>
              {seasonStatusLabel[selected.status]}
            </AdminTag>
          }
        >
          {selected.status === 'FAILED' ? (
            <AdminNotice tone="danger">
              <b className="font-semibold">자동 마감에 실패했어요</b>
              <p>
                11.01 00:00 · 랭킹 스냅샷을 읽지 못했어요 (Valkey 연결 시간 초과). 원인을 해결한 뒤
                다시 실행해 주세요.
              </p>
              <button
                type="button"
                onClick={() => {
                  update('CLOSED_PENDING')
                  showToast('마감을 다시 실행했어요')
                }}
                className={buttonClass('primary', 'sm')}
              >
                <AdminIcon name="refresh" size={16} />
                다시 실행
              </button>
            </AdminNotice>
          ) : (
            <>
              {editable && (selected.pendingReports > 0 || selected.suspicious > 0) && (
                <AdminNotice>
                  <p>
                    미처리 신고 <b className="font-semibold">{selected.pendingReports}건</b>, 부정
                    의심 사용자 <b className="font-semibold">{selected.suspicious}명</b>이 있어요.
                    확정 전에 확인해 주세요.
                  </p>
                </AdminNotice>
              )}

              <div className="flex flex-col gap-1.5">
                <p className={fieldLabelClass}>최종 순위 상위 10명</p>
                <ol aria-label="최종 순위">
                  {ranked.map((entry) => (
                    <li
                      key={entry.userId}
                      className={`border-border-default flex h-12 items-center gap-3 border-t text-sm first:border-t-0 ${
                        entry.out ? 'text-content-muted' : 'text-content'
                      }`}
                    >
                      <span className="w-6 font-semibold tabular-nums">{entry.rank ?? '-'}</span>
                      <span className="flex min-w-0 flex-1 items-center gap-1.5">
                        <span className={`truncate ${entry.out ? 'line-through' : ''}`}>
                          {entry.name}
                        </span>
                        {entry.suspicious && <AdminTag tone="danger">의심</AdminTag>}
                      </span>
                      <span
                        className={`shrink-0 whitespace-nowrap tabular-nums ${
                          entry.out ? 'text-content-muted' : 'text-content-secondary'
                        }`}
                      >
                        {entry.xp.toLocaleString()} XP
                      </span>
                      {editable && (
                        <button
                          type="button"
                          aria-label={`${entry.xp.toLocaleString()} XP ${entry.name} ${
                            entry.out ? '순위에 다시 포함' : '순위에서 제외'
                          }`}
                          onClick={() => toggle(entry.userId)}
                          className={buttonClass('ghost', 'sm')}
                        >
                          {entry.out ? '포함' : '제외'}
                        </button>
                      )}
                    </li>
                  ))}
                </ol>
              </div>

              <Divider />

              {editable ? (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <button
                    type="button"
                    onClick={() => setConfirming(true)}
                    className={buttonClass('primary')}
                  >
                    시즌 확정
                  </button>
                  <p className={noteTextClass}>
                    제외한 사용자는 보상에서 빠지고 아래 순위가 한 칸씩 올라가요.
                  </p>
                </div>
              ) : (
                <DoneNote>
                  {selected.confirmedAt
                    ? `${selected.confirmedAt} · ${selected.confirmedBy ?? '관리자'} 확정`
                    : '확정'}
                </DoneNote>
              )}
            </>
          )}
        </DetailPanel>
      </div>

      {confirming && (
        <AdminDialog
          title={`${selected.label} 시즌을 확정할까요?`}
          description={`확정하면 되돌릴 수 없어요. 제외 ${excluded.size}명 반영 후 최종 순위와 보상이 정해져요.`}
          confirmLabel="확정"
          onClose={() => setConfirming(false)}
          onConfirm={() => {
            confirmSeason()
            setConfirming(false)
            showToast('시즌을 확정했어요')
          }}
        />
      )}
    </div>
  )
}
