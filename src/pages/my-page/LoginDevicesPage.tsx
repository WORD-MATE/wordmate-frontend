import { DesktopIcon, MobileIcon } from '@/components/icons/WordmateIcons'
import PageTitle from '@/components/layout/PageTitle'
import { getDevices, signOutDevice } from '@/api/devices'
import { useApiMutation } from '@/hooks/useApiMutation'
import { useApiQuery } from '@/hooks/useApiQuery'
import { toLoginDevice, type LoginDevice } from '@/pages/my-page/devicesData'
import { paths } from '@/routes/paths'

function DeviceIcon({ kind }: { kind: LoginDevice['kind'] }) {
  return kind === 'desktop' ? <DesktopIcon /> : <MobileIcon />
}

export default function LoginDevicesPage() {
  const query = useApiQuery('devices', getDevices)
  const signOut = useApiMutation(signOutDevice)

  const devices = (query.data ?? []).map(toLoginDevice)
  const otherDevices = devices.filter((device) => !device.current)

  const logoutDevice = async (deviceId: string) => {
    await signOut.run(deviceId)
    query.reload()
  }

  const logoutOthers = async () => {
    for (const device of otherDevices) await signOut.run(device.id)
    query.reload()
  }

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col">
      <PageTitle title="로그인 기기 관리" backTo={paths.myPage} backLabel="마이페이지로 돌아가기" />

      <p className="text-content-secondary text-sm leading-[21px] tracking-[-0.15px]">
        모르는 기기가 있으면 로그아웃해 주세요. 로그아웃한 기기는 다시 로그인해야 써요.
      </p>

      <section aria-label="로그인된 기기" className="flex flex-col pt-7">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-content-muted px-1 text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
            로그인된 기기 {devices.length}대
          </h2>

          {otherDevices.length > 0 && (
            <button
              type="button"
              onClick={logoutOthers}
              className="text-error hover:bg-background-subtle flex h-7 items-center justify-center rounded-sm px-1.5 text-[13px] leading-[19.5px] font-bold"
            >
              다른 기기 모두 로그아웃
            </button>
          )}
        </div>

        {query.loading && (
          <p className="text-content-muted pt-3 text-[13px] leading-[19.5px]">
            기기 목록을 불러오고 있어요
          </p>
        )}

        {query.error && (
          <p role="status" className="text-content-muted pt-3 text-[13px] leading-[19.5px]">
            기기 목록을 불러오지 못했어요
          </p>
        )}

        <ul className="bg-background-card mt-2 flex flex-col rounded-lg px-5 py-1">
          {devices.map((device) => (
            <li
              key={device.id}
              className="border-border-default flex items-center gap-3.5 border-b py-3.5 last:border-b-0"
            >
              <span className="bg-background-icon flex size-11 shrink-0 items-center justify-center rounded-md">
                <DeviceIcon kind={device.kind} />
              </span>

              <span className="flex min-w-0 flex-1 flex-col">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-content truncate text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
                    {device.name}
                  </span>
                  {device.current && (
                    <span className="bg-brand text-content-on-accent flex h-[22px] shrink-0 items-center rounded-xs px-[7px] text-xs leading-[18px] font-semibold tracking-[-0.15px]">
                      이 기기
                    </span>
                  )}
                </span>
                <span className="text-content-secondary truncate text-[13px] leading-[19.5px] tracking-[-0.15px]">
                  {device.detail}
                </span>
              </span>

              {!device.current && (
                <button
                  type="button"
                  onClick={() => logoutDevice(device.id)}
                  aria-label={`${device.name} 로그아웃`}
                  className="bg-background-subtle text-content hover:bg-background-disabled flex h-9 shrink-0 items-center justify-center rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold"
                >
                  로그아웃
                </button>
              )}
            </li>
          ))}
        </ul>

        {!query.loading && !query.error && otherDevices.length === 0 && (
          <p className="text-content-muted pt-3 text-[13px] leading-[19.5px] tracking-[-0.15px]">
            이 기기 말고는 로그인된 기기가 없어요.
          </p>
        )}
      </section>
    </div>
  )
}
