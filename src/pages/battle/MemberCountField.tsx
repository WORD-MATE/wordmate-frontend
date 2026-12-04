import { useId } from 'react'
import { MAX_MEMBERS, MIN_MEMBERS } from '@/pages/battle/createRoomData'

type MemberCountFieldProps = {
  value: number
  onChange: (value: number) => void
}

export default function MemberCountField({ value, onChange }: MemberCountFieldProps) {
  const inputId = useId()
  const percent = ((value - MIN_MEMBERS) / (MAX_MEMBERS - MIN_MEMBERS)) * 100

  return (
    <div className="bg-background-card flex flex-col gap-3.5 rounded-lg px-5 pt-4 pb-[18px]">
      <div className="flex items-center justify-between gap-3">
        <span className="flex flex-col">
          <label
            htmlFor={inputId}
            className="text-content text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]"
          >
            최대 인원
          </label>
          <span className="text-content-secondary text-[13px] leading-[19.5px] tracking-[-0.15px]">
            {MIN_MEMBERS}명부터 {MAX_MEMBERS}명까지
          </span>
        </span>
        <span className="text-content text-[22px] leading-[33px] font-extrabold tracking-[-0.15px]">
          {value}명
        </span>
      </div>

      <div className="has-[:focus-visible]:ring-content relative flex h-5 items-center rounded-[3px] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-4">
        <span
          aria-hidden="true"
          className="bg-background-disabled absolute inset-x-0 h-1.5 overflow-clip rounded-[3px]"
        >
          <span className="bg-brand block h-full" style={{ width: `${percent}%` }} />
        </span>
        <span
          aria-hidden="true"
          className="bg-background border-brand absolute size-5 rounded-full border-[3px]"
          style={{ left: `calc(${percent}% - ${(percent / 100) * 20}px)` }}
        />
        <input
          id={inputId}
          type="range"
          min={MIN_MEMBERS}
          max={MAX_MEMBERS}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          className="absolute inset-0 h-5 w-full cursor-pointer opacity-0"
        />
      </div>
    </div>
  )
}
