import { useState } from 'react'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import PageTitle from '@/components/layout/PageTitle'
import { findTermsDoc, termsTabOptions, type TermsDocId } from '@/pages/my-page/termsData'
import { paths } from '@/routes/paths'

export default function TermsPage() {
  const [docId, setDocId] = useState<TermsDocId>('terms')
  const doc = findTermsDoc(docId)

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col">
      <PageTitle
        title="약관 · 개인정보처리방침"
        backTo={paths.myPage}
        backLabel="마이페이지로 돌아가기"
      />

      <SegmentedTabs
        label="문서 보기"
        options={termsTabOptions}
        value={docId}
        onChange={setDocId}
      />

      <article aria-label={doc.title} className="flex flex-col pt-5">
        <h2 className="text-content text-xl leading-[30px] font-extrabold tracking-[-0.4px]">
          {doc.title}
        </h2>
        <p className="text-content-muted pt-1 text-[13px] leading-[19.5px] tracking-[-0.15px]">
          {doc.version} · {doc.effectiveDate}
        </p>

        <div className="border-border-default mt-4 flex flex-col gap-5 border-t pt-6">
          {doc.clauses.map((clause) => (
            <section key={clause.heading} className="flex flex-col gap-1">
              <h3 className="text-content text-sm leading-[21px] font-bold tracking-[-0.15px]">
                {clause.heading}
              </h3>
              <p className="text-content-secondary text-[13px] leading-[22px] tracking-[-0.15px]">
                {clause.body}
              </p>
            </section>
          ))}
        </div>
      </article>
    </div>
  )
}
