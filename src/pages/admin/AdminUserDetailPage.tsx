import { useId, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import AdminIcon from '@/pages/admin/AdminIcon'
import ToggleSwitch from '@/components/controls/ToggleSwitch'
import {
  AdminDialog,
  AdminPageHeader,
  AdminSection,
  AdminTag,
  ChoiceGroup,
  KeyValueList,
  LengthCounter,
} from '@/pages/admin/AdminUi'
import {
  accountStatusLabel,
  adminUsers,
  auditLogs,
  classLabel,
  dateAfterDays,
  dotDate,
  initialTeacherClassIds,
  LIMITS,
  schoolClasses,
  userAffiliation,
  type AccountStatus,
  type AdminUser,
} from '@/pages/admin/adminData'
import { currentUser } from '@/pages/admin/adminSession'
import {
  buttonClass,
  columnsClass,
  emptyTextClass,
  errorTextClass,
  fieldLabelClass,
  inputClass,
  noteTextClass,
  stackClass,
  textareaClass,
  textLinkClass,
} from '@/pages/admin/adminStyles'
import { useAdminToast } from '@/pages/admin/adminToast'
import { paths } from '@/routes/paths'

type SuspendDays = '1' | '7' | '30' | '0'

const suspendOptions: { id: SuspendDays; label: string }[] = [
  { id: '1', label: '1일' },
  { id: '7', label: '7일' },
  { id: '30', label: '30일' },
  { id: '0', label: '영구' },
]

type Suspension = { until: string; reason: string }

const statusTone = (status: AccountStatus) => (status === 'SUSPENDED' ? 'danger' : 'default')

const XP_INPUT = /^-?\d{0,5}$/

function xpError(raw: string, totalXp: number) {
  if (raw === '' || raw === '-') return null
  const delta = Number(raw)
  if (delta === 0) return '0은 조정할 수 없어요'
  if (Math.abs(delta) > LIMITS.xpAbs)
    return `한 번에 ${LIMITS.xpAbs.toLocaleString()} XP까지 조정할 수 있어요`
  if (totalXp + delta < 0) return '조정 후 XP는 0보다 작을 수 없어요'
  return null
}

export default function AdminUserDetailPage() {
  const { userId } = useParams()
  const user = adminUsers.find((candidate) => candidate.userId === userId)

  if (!user) {
    return (
      <div>
        <AdminPageHeader
          back={{ to: paths.adminUsers, label: '사용자 관리' }}
          title="사용자를 찾을 수 없어요"
          description="탈퇴했거나 주소가 잘못됐을 수 있어요"
        />
        <Link to={paths.adminUsers} className={buttonClass('secondary', 'sm')}>
          사용자 목록으로
        </Link>
      </div>
    )
  }

  return <UserDetail key={user.userId} user={user} />
}

function UserDetail({ user }: { user: AdminUser }) {
  const showToast = useAdminToast()
  const xpId = useId()
  const xpReasonId = useId()
  const suspendReasonId = useId()

  const isSelf = user.userId === currentUser.userId
  const [status, setStatus] = useState<AccountStatus>(user.status)
  const [suspension, setSuspension] = useState<Suspension | null>(
    user.status === 'SUSPENDED' ? (user.suspension ?? { until: '-', reason: '-' }) : null,
  )
  const [isAdmin, setIsAdmin] = useState(user.isAdmin)
  const [totalXp, setTotalXp] = useState(user.totalXp)
  const [suspending, setSuspending] = useState(false)
  const [suspendDays, setSuspendDays] = useState<SuspendDays>('7')
  const [suspendReason, setSuspendReason] = useState('')
  const [xpDelta, setXpDelta] = useState('')
  const [xpReason, setXpReason] = useState('')
  const [classIds, setClassIds] = useState<string[]>(
    user.role === 'TEACHER' ? initialTeacherClassIds : [],
  )

  const withdrawn = status === 'WITHDRAWN'
  const otherAdminCount = adminUsers.filter(
    (candidate) => candidate.isAdmin && candidate.userId !== user.userId,
  ).length
  const isLastAdmin = isAdmin && otherAdminCount === 0
  const xpMessage = xpError(xpDelta, totalXp)
  const xpValid =
    xpDelta !== '' && xpDelta !== '-' && xpMessage === null && xpReason.trim().length > 0
  const history = auditLogs.filter((log) => log.targetUserId === user.userId)

  const applyXp = () => {
    const delta = Number(xpDelta)
    setTotalXp((current) => current + delta)
    showToast(`XP ${delta > 0 ? '+' : ''}${delta.toLocaleString()} 조정했어요`)
    setXpDelta('')
    setXpReason('')
  }

  const toggleClass = (classId: string) =>
    setClassIds((current) =>
      current.includes(classId) ? current.filter((id) => id !== classId) : [...current, classId],
    )

  const adminHint = isSelf
    ? '내 권한은 다른 관리자만 바꿀 수 있어요'
    : isLastAdmin
      ? '마지막 관리자는 회수할 수 없어요'
      : '관리자 화면 전체에 접근해요'

  const changeAdmin = (next: boolean) => {
    if (isSelf) {
      showToast('내 관리자 권한은 직접 바꿀 수 없어요')
      return
    }
    if (!next && isLastAdmin) {
      showToast('마지막 관리자의 권한은 회수할 수 없어요')
      return
    }
    setIsAdmin(next)
    showToast(next ? '관리자 권한을 부여했어요' : '관리자 권한을 회수했어요')
  }

  const closeSuspend = () => {
    setSuspending(false)
    setSuspendReason('')
    setSuspendDays('7')
  }

  const suspend = () => {
    const days = Number(suspendDays)
    setStatus('SUSPENDED')
    setSuspension({
      until: days === 0 ? '영구' : `${dateAfterDays(days)}까지`,
      reason: suspendReason.trim(),
    })
    closeSuspend()
    showToast(`${days === 0 ? '영구' : `${days}일`} 이용 정지했어요`)
  }

  return (
    <div>
      <AdminPageHeader
        back={{ to: paths.adminUsers, label: '사용자 관리' }}
        title={
          <>
            {user.name}
            {status !== 'ACTIVE' && (
              <AdminTag tone={statusTone(status)}>{accountStatusLabel[status]}</AdminTag>
            )}
            {user.role === 'TEACHER' && <AdminTag>교사</AdminTag>}
            {isAdmin && <AdminTag>관리자</AdminTag>}
            {isSelf && <AdminTag>나</AdminTag>}
          </>
        }
        meta={
          <span className="tabular-nums">
            {user.studentNumber ? `학번 ${user.studentNumber} · ` : ''}
            {userAffiliation(user)} · 가입 {dotDate(user.joinedAt)}
          </span>
        }
      />

      <div className={columnsClass}>
        <div className={stackClass}>
          {user.role === 'STUDENT' && (
            <AdminSection title="학습·대결" count="이번 주 기준">
              <dl className="grid grid-cols-2 gap-y-4 sm:grid-cols-4">
                {[
                  ['누적 XP', totalXp.toLocaleString()],
                  ['이번 주 순위', '14위'],
                  ['정답률', '81%'],
                  ['대결', '23회'],
                ].map(([label, value]) => (
                  <div key={label} className="flex flex-col gap-0.5">
                    <dt className="text-content-muted text-[13px]">{label}</dt>
                    <dd className="text-content text-xl font-bold tracking-[-0.2px] tabular-nums">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            </AdminSection>
          )}

          {user.role === 'STUDENT' && !withdrawn && (
            <AdminSection
              title="XP 조정"
              description="레벨·티어·랭킹에 바로 반영되고 학생의 XP 내역에 '관리자 조정'으로 남아요"
            >
              <form
                className="flex flex-col gap-4"
                onSubmit={(event) => {
                  event.preventDefault()
                  if (xpValid) applyXp()
                }}
              >
                <div className="grid gap-3 sm:grid-cols-[160px_minmax(0,1fr)]">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={xpId} className={fieldLabelClass}>
                      증감
                    </label>
                    <input
                      id={xpId}
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="예: -120"
                      value={xpDelta}
                      aria-invalid={xpMessage !== null}
                      onChange={(event) => {
                        const next = event.target.value.trim()
                        if (XP_INPUT.test(next)) setXpDelta(next)
                      }}
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={xpReasonId} className={fieldLabelClass}>
                      사유
                    </label>
                    <input
                      id={xpReasonId}
                      placeholder="예: 반복 대결 오류 보정"
                      maxLength={LIMITS.shortText}
                      value={xpReason}
                      onChange={(event) => setXpReason(event.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>
                {xpMessage && <p className={errorTextClass}>{xpMessage}</p>}
                <div>
                  <button
                    type="submit"
                    disabled={!xpValid}
                    className={buttonClass('primary', 'sm')}
                  >
                    조정 적용
                  </button>
                </div>
              </form>
            </AdminSection>
          )}

          {user.role === 'TEACHER' && !withdrawn && (
            <AdminSection
              title="담당 반"
              count={`${classIds.length}개`}
              description="교사가 첫 로그인 때 고른 값이에요. 잘못 골랐을 때만 고쳐 주세요"
            >
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {schoolClasses.map((schoolClass) => {
                  const selected = classIds.includes(schoolClass.classId)
                  return (
                    <button
                      key={schoolClass.classId}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleClass(schoolClass.classId)}
                      className={`flex h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold transition-colors ${
                        selected
                          ? 'bg-background-disabled text-content'
                          : 'bg-background-subtle text-content-secondary hover:bg-background-disabled'
                      }`}
                    >
                      <span
                        className={`flex size-[18px] shrink-0 items-center justify-center rounded-xs ${
                          selected
                            ? 'bg-brand text-content-on-accent'
                            : 'border-border-input bg-background border'
                        }`}
                      >
                        {selected && <AdminIcon name="check" size={14} />}
                      </span>
                      {classLabel(schoolClass)}
                    </button>
                  )
                })}
              </div>
              {classIds.length === 0 && (
                <p className={errorTextClass}>담당 반을 하나 이상 골라 주세요</p>
              )}
              <div>
                <button
                  type="button"
                  disabled={classIds.length === 0}
                  onClick={() => showToast('담당 반을 저장했어요')}
                  className={buttonClass('primary', 'sm')}
                >
                  저장
                </button>
              </div>
            </AdminSection>
          )}

          <AdminSection title="제재·변경 이력" count={history.length || undefined}>
            {history.length ? (
              <ul>
                {history.map((log) => (
                  <li
                    key={log.id}
                    className="[&+&]:border-border-default py-3 text-sm [&+&]:border-t"
                  >
                    <p className="text-content font-medium">{log.action}</p>
                    <p className="text-content-muted pt-0.5 text-[13px] tabular-nums">
                      {log.at} · {log.admin}
                      {log.memo && ` · ${log.memo}`}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={emptyTextClass}>이력이 없어요</p>
            )}
          </AdminSection>
        </div>

        <div className={stackClass}>
          <AdminSection title="계정 상태">
            {withdrawn ? (
              <p className="text-content-secondary text-[13px] leading-[1.6]">
                탈퇴한 계정 · 같은 DataGSM 계정으로 다시 로그인하면 새 계정이 만들어져요
              </p>
            ) : status === 'SUSPENDED' && suspension ? (
              <>
                <KeyValueList
                  items={[
                    {
                      label: '정지 기간',
                      value: <span className="tabular-nums">{suspension.until}</span>,
                    },
                    {
                      label: '사유',
                      value: (
                        <span className="break-words whitespace-pre-wrap">{suspension.reason}</span>
                      ),
                    },
                  ]}
                />
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setStatus('ACTIVE')
                      setSuspension(null)
                      showToast('정지를 해제했어요')
                    }}
                    className={buttonClass('secondary', 'sm')}
                  >
                    정지 해제
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-content-secondary text-[13px] leading-[1.6]">
                  {isSelf
                    ? '내 계정은 정지할 수 없어요'
                    : '정상 이용 중 · 정지하면 사유가 사용자에게 안내돼요'}
                </p>
                {!isSelf && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setSuspending(true)}
                      className={buttonClass('danger', 'sm')}
                    >
                      이용 정지
                    </button>
                  </div>
                )}
              </>
            )}
          </AdminSection>

          {!withdrawn && (
            <div className="flex items-center justify-between gap-4">
              <span className="flex flex-col gap-0.5">
                <span className="text-content text-sm font-semibold">관리자 권한</span>
                <small className="text-content-secondary text-[13px]">{adminHint}</small>
              </span>
              <ToggleSwitch
                label="관리자 권한"
                labelHidden
                checked={isAdmin}
                onChange={changeAdmin}
              />
            </div>
          )}

          <p className={noteTextClass}>이 화면을 연 기록과 모든 변경은 감사 로그에 남아요</p>

          {history.length > 0 && (
            <Link to={paths.adminSystem} className={`${textLinkClass} self-start`}>
              전체 감사 로그
              <AdminIcon name="chevronRight" size={14} />
            </Link>
          )}
        </div>
      </div>

      {suspending && (
        <AdminDialog
          title={`${user.name} 이용 정지`}
          confirmLabel="정지하기"
          confirmVariant="danger"
          confirmDisabled={!suspendReason.trim()}
          onConfirm={suspend}
          onClose={closeSuspend}
        >
          <div className="flex flex-col gap-4">
            <ChoiceGroup
              label="정지 기간"
              options={suspendOptions}
              value={suspendDays}
              onChange={setSuspendDays}
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor={suspendReasonId} className={fieldLabelClass}>
                사유 (사용자에게 안내돼요)
              </label>
              <textarea
                id={suspendReasonId}
                maxLength={LIMITS.memo}
                value={suspendReason}
                onChange={(event) => setSuspendReason(event.target.value)}
                className={textareaClass}
              />
              <LengthCounter length={suspendReason.length} max={LIMITS.memo} />
            </div>
          </div>
        </AdminDialog>
      )}
    </div>
  )
}
