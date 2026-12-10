import { useLocation, useNavigate } from 'react-router-dom'
import loudspeaker from '@/assets/icons/loudspeaker-32.svg'
import { BrandLockup } from '@/components/icons/WordmateIcons'
import {
  DEFAULT_MAINTENANCE_MESSAGE,
  formatMaintenanceEnd,
  maintenanceInfo,
  type MaintenanceInfo,
} from '@/pages/maintenance/maintenanceData'
import { paths } from '@/routes/paths'

export default function MaintenancePage() {
  const navigate = useNavigate()
  // 관리자 시스템 화면의 미리보기는 입력 중인 값을 router state로 넘겨 준다.
  const preview = (useLocation().state as { preview?: MaintenanceInfo } | null)?.preview
  const { message, endsAt } = preview ?? maintenanceInfo
  const end = formatMaintenanceEnd(endsAt)

  return (
    <main className="bg-background flex min-h-dvh flex-col items-center justify-center px-5 py-16 text-center">
      <BrandLockup />

      <span className="bg-background-subtle text-content mt-12 flex size-16 items-center justify-center rounded-lg">
        <img src={loudspeaker} alt="" aria-hidden="true" width={32} height={32} />
      </span>

      <h1 className="text-content pt-6 text-[26px] leading-[39px] font-extrabold tracking-[-0.78px]">
        서버 점검 중이에요
      </h1>
      {end && (
        <p className="text-content pt-2 text-[17px] leading-[25.5px] font-bold tabular-nums">
          {end}
        </p>
      )}
      <p className="text-content-secondary max-w-[360px] pt-3 text-[15px] leading-[24px] tracking-[-0.15px] break-words whitespace-pre-line">
        {message?.trim() || DEFAULT_MAINTENANCE_MESSAGE}
      </p>

      <button
        type="button"
        onClick={() => navigate(paths.home, { replace: true })}
        className="bg-background-subtle text-content hover:bg-background-disabled mt-8 flex h-12 items-center justify-center rounded-md px-6 text-[15px] leading-[22.5px] font-bold"
      >
        다시 확인하기
      </button>
    </main>
  )
}
