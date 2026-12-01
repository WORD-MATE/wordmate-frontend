import { useEffect, useState } from 'react'
import { CopyIcon, ShareIcon } from '@/components/icons/WordmateIcons'

type InvitationPanelProps = {
  code: string
  link: string
  packName: string
  direction: string
  questions: string
}

type CopyTarget = 'code' | 'link'
type CopyState = { target: CopyTarget; ok: boolean } | null

const buttonClass =
  'bg-background-subtle text-content hover:bg-background-disabled flex h-9 items-center justify-center gap-2 rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold'

export default function InvitationPanel({
  code,
  link,
  packName,
  direction,
  questions,
}: InvitationPanelProps) {
  const [copied, setCopied] = useState<CopyState>(null)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(null), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = async (target: CopyTarget, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied({ target, ok: true })
    } catch {
      setCopied({ target, ok: false })
    }
  }

  const buttonLabel = (target: CopyTarget, idle: string) => {
    if (copied?.target !== target) return idle
    return copied.ok ? '복사했어요' : '복사하지 못했어요'
  }

  const summary = [
    { term: '단어팩', description: packName },
    { term: '문제 방식', description: direction },
    { term: '문항', description: questions },
  ]

  return (
    <section
      aria-label="초대 정보"
      className="bg-background-card desktop:grid-cols-[342px_586px] desktop:gap-x-12 grid grid-cols-1 gap-y-6 rounded-lg px-8 py-7"
    >
      <div className="flex flex-col">
        <p className="text-content-muted text-[13px] leading-[19.5px] font-semibold tracking-[-0.15px]">
          초대 코드
        </p>

        <span
          role="img"
          aria-label={`초대 코드 ${code.split('').join(' ')}`}
          className="flex gap-1.5 pt-2.5"
        >
          {code.split('').map((char, index) => (
            <span
              key={`${char}-${index}`}
              aria-hidden="true"
              className="bg-background-disabled flex h-[60px] min-w-0 flex-1 items-center justify-center rounded-md text-[28px] leading-[42px] font-extrabold tracking-[-0.15px]"
            >
              {char}
            </span>
          ))}
        </span>

        <div className="flex gap-2 pt-3.5">
          <button type="button" onClick={() => copy('code', code)} className={buttonClass}>
            <CopyIcon />
            {buttonLabel('code', '코드 복사')}
          </button>
          <button type="button" onClick={() => copy('link', link)} className={buttonClass}>
            <ShareIcon />
            {buttonLabel('link', '링크 공유')}
          </button>
        </div>

        <div aria-live="polite" className="text-content-muted pt-2 text-xs leading-[18px]">
          {copied?.ok === false && '복사가 막혀 있어요. 코드를 직접 적어 주세요.'}
        </div>
      </div>

      <dl className="desktop:justify-end flex flex-wrap items-start gap-x-12 gap-y-4 self-center">
        {summary.map(({ term, description }) => (
          <div key={term} className="flex flex-col">
            <dt className="text-content-muted text-xs leading-[18px] tracking-[-0.15px]">{term}</dt>
            <dd className="text-content pt-0.5 text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
              {description}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
