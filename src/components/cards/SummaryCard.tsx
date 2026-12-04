import { useId, type ReactNode } from 'react'

export type SummaryRow = {
  term: string
  description: string
}

type SummaryCardProps = {
  title: string
  rows: SummaryRow[]
  children: ReactNode
  footnote?: string
}

export default function SummaryCard({ title, rows, children, footnote }: SummaryCardProps) {
  const titleId = useId()

  return (
    <section
      aria-labelledby={titleId}
      className="bg-background-card flex flex-col gap-3 rounded-lg p-5"
    >
      <p id={titleId} className="text-content text-base leading-6 font-bold tracking-[-0.15px]">
        {title}
      </p>

      <dl className="flex flex-col gap-2.5 pt-[19px] pb-[23px]">
        {rows.map(({ term, description }) => (
          <div key={term} className="flex items-start justify-between gap-3">
            <dt className="text-content-muted text-sm leading-[21px] tracking-[-0.15px]">{term}</dt>
            <dd className="text-content pl-10 text-sm leading-[21px] font-semibold tracking-[-0.15px]">
              {description}
            </dd>
          </div>
        ))}
      </dl>

      {children}

      {footnote && (
        <p className="text-content-muted text-center text-xs leading-[18px] tracking-[-0.15px]">
          {footnote}
        </p>
      )}
    </section>
  )
}
