import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminIcon from '@/pages/admin/AdminIcon'
import ToggleSwitch from '@/components/controls/ToggleSwitch'
import {
  AdminTable,
  AdminTableBody,
  AdminTableHead,
  AdminTableRow,
  Cell,
  CellSub,
  HeadCell,
} from '@/pages/admin/AdminTable'
import { AdminDialog, AdminPageHeader, AdminSection, AdminTag } from '@/pages/admin/AdminUi'
import {
  auditLogs,
  batchJobs,
  compareVersion,
  isValidStoreUrl,
  isValidVersion,
  LIMITS,
  type BatchJob,
} from '@/pages/admin/adminData'
import {
  buttonClass,
  errorTextClass,
  evenColumnsClass,
  fieldLabelClass,
  inputClass,
  inputClassFor,
  noteTextClass,
  textLinkClass,
} from '@/pages/admin/adminStyles'
import { useAdminToast } from '@/pages/admin/adminToast'
import { paths } from '@/routes/paths'

type Platform = 'IOS' | 'ANDROID'

const platformLabel: Record<Platform, string> = { IOS: 'iOS', ANDROID: 'Android' }
const platforms: Platform[] = ['IOS', 'ANDROID']
const versionKinds = [
  { index: 0, label: '최소' },
  { index: 1, label: '최신' },
] as const

const storePlaceholder: Record<Platform, string> = {
  IOS: 'https://apps.apple.com/...',
  ANDROID: 'https://play.google.com/store/apps/...',
}

const JOB_REQUEST_DELAY = 800

// 기본 종료 예정: 내일 04:00 (datetime-local 형식)
function defaultMaintenanceEnd() {
  const end = new Date()
  end.setDate(end.getDate() + 1)
  end.setHours(4, 0, 0, 0)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${end.getFullYear()}-${pad(end.getMonth() + 1)}-${pad(end.getDate())}T04:00`
}

const formatRun = (iso: string) => iso.slice(5, 16).replace('T', ' ').replace('-', '.')

const formatLogTime = (at: string) => at.slice(5).replace('-', '.')

export default function AdminSystemPage() {
  const showToast = useAdminToast()
  const baseId = useId()
  const [maintenance, setMaintenance] = useState(false)
  const [message, setMessage] = useState('11월 12일 02:00~04:00 서버 점검 중이에요.')
  const [maintenanceEnd, setMaintenanceEnd] = useState(defaultMaintenanceEnd)
  // 렌더 중에는 Date.now()를 부를 수 없어서, 입력을 바꾸거나 점검을 켜려는 때에 갱신해 둔다.
  const [checkedAt, setCheckedAt] = useState(() => Date.now())

  const [versions, setVersions] = useState<Record<Platform, [string, string]>>({
    IOS: ['1.2.0', '1.3.0'],
    ANDROID: ['1.2.0', '1.3.1'],
  })
  const [storeUrls, setStoreUrls] = useState<Record<Platform, string>>({
    IOS: 'https://apps.apple.com/kr/app/word-mate/id0000000000',
    ANDROID: 'https://play.google.com/store/apps/details?id=kr.wordmate.app',
  })
  const [confirmMaintenance, setConfirmMaintenance] = useState(false)

  const [running, setRunning] = useState<string[]>([])
  const timersRef = useRef(new Map<string, number>())

  useEffect(() => {
    const timers = timersRef.current
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [])

  const failedCount = batchJobs.filter((job) => job.status === 'FAILED').length

  const endError =
    maintenanceEnd && Date.parse(maintenanceEnd) <= checkedAt
      ? '종료 예정 시각은 지금보다 뒤여야 해요'
      : null
  const maintenanceReady = endError === null

  const versionError = (platform: Platform): string | null => {
    const [min, latest] = versions[platform]
    if ((min && !isValidVersion(min)) || (latest && !isValidVersion(latest)))
      return '1, 1.2, 1.2.0처럼 숫자와 점으로 적어 주세요'
    if (min && latest && compareVersion(min, latest) > 0)
      return '최소 버전은 최신 버전보다 높을 수 없어요'
    return null
  }
  const storeUrlError = (platform: Platform): string | null =>
    storeUrls[platform] && !isValidStoreUrl(storeUrls[platform])
      ? 'https://로 시작하는 주소를 적어 주세요'
      : null
  const configErrors = platforms.flatMap((platform) =>
    [versionError(platform), storeUrlError(platform)]
      .filter((error): error is string => error !== null)
      .map((error) => ({
        key: `${platform}-${error}`,
        text: `${platformLabel[platform]}: ${error}`,
      })),
  )

  const changeMaintenance = (checked: boolean) => {
    if (checked) {
      setCheckedAt(Date.now())
      setConfirmMaintenance(true)
      return
    }
    setMaintenance(false)
    showToast('점검 모드를 껐어요')
  }

  const runJob = (job: BatchJob) => {
    setRunning((prev) => [...prev, job.job])
    const timer = window.setTimeout(() => {
      timersRef.current.delete(job.job)
      setRunning((prev) => prev.filter((name) => name !== job.job))
      showToast(`${job.label} 실행을 요청했어요`)
    }, JOB_REQUEST_DELAY)
    timersRef.current.set(job.job, timer)
  }

  const setVersion = (platform: Platform, index: 0 | 1, value: string) =>
    setVersions((prev) => {
      const next: [string, string] = [...prev[platform]]
      next[index] = value.replace(/\s/g, '')
      return { ...prev, [platform]: next }
    })

  return (
    <div>
      <AdminPageHeader title="시스템" />

      <div className={evenColumnsClass}>
        <AdminSection title="서버 점검">
          <div className="flex items-center justify-between gap-4">
            <span className="flex flex-col gap-0.5">
              <span className="text-content text-sm font-semibold">
                점검 모드 {maintenance ? '켜짐' : '꺼짐'}
              </span>
              <small className="text-content-secondary text-[13px]">
                켜면 모든 API가 503과 아래 문구를 돌려줘요
              </small>
            </span>
            <ToggleSwitch
              label="점검 모드"
              labelHidden
              checked={maintenance}
              onChange={changeMaintenance}
            />
          </div>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${baseId}-message`} className={fieldLabelClass}>
                안내 문구
              </label>
              <input
                id={`${baseId}-message`}
                className={inputClass}
                maxLength={LIMITS.shortText}
                value={message}
                placeholder="서버 점검 중입니다."
                onChange={(event) => setMessage(event.target.value)}
              />
              <p className={noteTextClass}>비워 두면 ‘서버 점검 중입니다.’가 보여요</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${baseId}-end`} className={fieldLabelClass}>
                종료 예정
              </label>
              <input
                id={`${baseId}-end`}
                type="datetime-local"
                className={inputClass}
                value={maintenanceEnd}
                aria-invalid={endError !== null}
                onChange={(event) => {
                  setCheckedAt(Date.now())
                  setMaintenanceEnd(event.target.value)
                }}
              />
              {endError ? (
                <p className={errorTextClass}>{endError}</p>
              ) : (
                <p className={noteTextClass}>비워 두면 끝나는 시각 없이 안내해요</p>
              )}
            </div>
          </div>
          {maintenance && (
            <div>
              <button
                type="button"
                disabled={!maintenanceReady}
                className={buttonClass('secondary', 'sm')}
                onClick={() => showToast('점검 안내를 바꿨어요')}
              >
                안내 저장
              </button>
            </div>
          )}
          <Link
            to={paths.maintenance}
            state={{
              preview: { message: message || null, endsAt: maintenanceEnd || null },
            }}
            className={`${textLinkClass} self-start`}
          >
            사용자에게 보이는 점검 화면
            <AdminIcon name="chevronRight" size={14} />
          </Link>
        </AdminSection>

        <AdminSection
          title="앱 버전"
          description="iOS·Android 앱만 해당돼요 · 최소 버전보다 낮으면 강제 업데이트, 최신 버전보다 낮으면 닫을 수 있는 안내 · 비워 두면 검사하지 않아요"
        >
          <table aria-label="앱 버전" className="w-full border-collapse">
            <thead>
              <tr>
                {['플랫폼', '최소', '최신'].map((label) => (
                  <th
                    key={label}
                    scope="col"
                    className="text-content-muted pr-2 pb-1 text-left text-[13px] font-medium"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {platforms.map((platform) => (
                <tr key={platform}>
                  <th scope="row" className="text-content py-1 pr-2 text-left text-sm font-medium">
                    {platformLabel[platform]}
                  </th>
                  {versionKinds.map(({ index, label }) => (
                    <td key={index} className="py-1 pr-2 last:pr-0">
                      <input
                        className={`${inputClassFor('field')} tabular-nums`}
                        maxLength={15}
                        aria-invalid={versionError(platform) !== null}
                        value={versions[platform][index]}
                        onChange={(event) => setVersion(platform, index, event.target.value)}
                        aria-label={`${platformLabel[platform]} ${label} 버전`}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex flex-col gap-3">
            <p className={fieldLabelClass}>스토어 주소</p>
            {platforms.map((platform) => (
              <div
                key={platform}
                className="grid grid-cols-[72px_minmax(0,1fr)] items-center gap-2"
              >
                <label
                  htmlFor={`${baseId}-store-${platform}`}
                  className="text-content text-sm font-medium"
                >
                  {platformLabel[platform]}
                </label>
                <input
                  id={`${baseId}-store-${platform}`}
                  type="url"
                  inputMode="url"
                  className={inputClassFor('field')}
                  maxLength={300}
                  placeholder={storePlaceholder[platform]}
                  aria-invalid={storeUrlError(platform) !== null}
                  value={storeUrls[platform]}
                  onChange={(event) =>
                    setStoreUrls((prev) => ({ ...prev, [platform]: event.target.value.trim() }))
                  }
                />
              </div>
            ))}
            <p className={noteTextClass}>강제 업데이트 안내에서 이 주소로 보내요</p>
          </div>
          {configErrors.map(({ key, text }) => (
            <p key={key} className={errorTextClass}>
              {text}
            </p>
          ))}
          <div>
            <button
              type="button"
              disabled={configErrors.length > 0}
              className={buttonClass('primary', 'sm')}
              onClick={() => showToast('앱 설정을 저장했어요')}
            >
              저장
            </button>
          </div>
        </AdminSection>
      </div>

      <AdminSection
        flush
        className="mt-14"
        title="배치 작업"
        action={failedCount > 0 ? <AdminTag tone="danger">실패 {failedCount}</AdminTag> : undefined}
      >
        <AdminTable label="배치 작업">
          <AdminTableHead>
            <HeadCell>작업</HeadCell>
            <HeadCell>주기</HeadCell>
            <HeadCell>마지막 실행</HeadCell>
            <HeadCell>결과</HeadCell>
            <HeadCell shrink />
          </AdminTableHead>
          <AdminTableBody>
            {batchJobs.map((job) => (
              <AdminTableRow key={job.job}>
                <Cell>
                  <b className="font-semibold">{job.label}</b>
                  <CellSub>
                    <span className="font-mono">{job.job}</span>
                  </CellSub>
                </Cell>
                <Cell label="주기">{job.schedule}</Cell>
                <Cell label="마지막 실행" className="tabular-nums">
                  {formatRun(job.lastRun)}
                </Cell>
                <Cell label="결과">
                  <span>
                    {job.status === 'FAILED' ? (
                      <AdminTag tone="danger">실패</AdminTag>
                    ) : (
                      <span className="text-content-secondary">성공</span>
                    )}
                    <CellSub>{job.detail}</CellSub>
                  </span>
                </Cell>
                <Cell shrink>
                  <button
                    type="button"
                    aria-label={`${job.label} 지금 실행`}
                    className={buttonClass('secondary', 'sm')}
                    disabled={running.includes(job.job)}
                    onClick={() => runJob(job)}
                  >
                    <AdminIcon name="refresh" size={14} />
                    {running.includes(job.job) ? '요청 중' : '지금 실행'}
                  </button>
                </Cell>
              </AdminTableRow>
            ))}
          </AdminTableBody>
        </AdminTable>
      </AdminSection>

      <AdminSection flush className="mt-14" title="감사 로그">
        <AdminTable label="감사 로그">
          <AdminTableHead>
            <HeadCell>작업</HeadCell>
            <HeadCell>대상</HeadCell>
            <HeadCell>관리자</HeadCell>
            <HeadCell>메모</HeadCell>
            <HeadCell numeric>일시</HeadCell>
          </AdminTableHead>
          <AdminTableBody>
            {auditLogs.map((log) => (
              <AdminTableRow key={log.id}>
                <Cell>
                  <b className="font-semibold">{log.action}</b>
                </Cell>
                <Cell label="대상">{log.target}</Cell>
                <Cell label="관리자">{log.admin}</Cell>
                <Cell label="메모" muted>
                  {log.memo || '-'}
                </Cell>
                <Cell label="일시" numeric muted>
                  {formatLogTime(log.at)}
                </Cell>
              </AdminTableRow>
            ))}
          </AdminTableBody>
        </AdminTable>
      </AdminSection>

      {confirmMaintenance && (
        <AdminDialog
          title="점검 모드를 켤까요?"
          description="켜는 즉시 모든 사용자가 서비스를 쓸 수 없고 점검 화면을 보게 돼요. 진행 중인 대결도 끊겨요."
          confirmLabel="점검 시작"
          confirmVariant="danger"
          confirmDisabled={!maintenanceReady}
          onClose={() => setConfirmMaintenance(false)}
          onConfirm={() => {
            setConfirmMaintenance(false)
            setMaintenance(true)
            showToast('점검 모드를 켰어요')
          }}
        >
          {!maintenanceReady && (
            <p className={errorTextClass}>종료 예정 시각을 먼저 확인해 주세요</p>
          )}
        </AdminDialog>
      )}
    </div>
  )
}
