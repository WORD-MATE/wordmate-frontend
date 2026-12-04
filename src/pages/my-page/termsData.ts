export type TermsDocId = 'terms' | 'privacy'

export type TermsClause = {
  heading: string
  body: string
}

export type TermsDoc = {
  id: TermsDocId
  label: string
  title: string
  version: string
  effectiveDate: string
  clauses: TermsClause[]
}

const serviceTerms: TermsClause[] = [
  {
    heading: '제1조 (목적)',
    body: '이 약관은 WORD MATE(이하 "서비스")를 광주소프트웨어마이스터고등학교 학생과 교사가 이용할 때의 권리와 의무, 책임을 정하는 것을 목적으로 해요.',
  },
  {
    heading: '제2조 (용어의 정의)',
    body: '"회원"은 학교 계정으로 로그인해 서비스를 이용하는 사람을 말해요. "단어팩"은 회원이 학습하는 단어 묶음을, "대결"은 회원끼리 같은 단어팩으로 겨루는 기능을 말해요.',
  },
  {
    heading: '제3조 (약관의 효력과 변경)',
    body: '이 약관은 서비스 안에 공지하는 것으로 효력이 생겨요. 약관을 바꿀 때는 적용일 7일 전까지 공지사항으로 알려드려요.',
  },
  {
    heading: '제4조 (회원 가입)',
    body: '학교에서 발급한 계정으로 로그인하면 회원이 돼요. 학년·반·번호는 학교 계정 정보를 그대로 가져와요.',
  },
  {
    heading: '제5조 (서비스의 제공)',
    body: '서비스는 단어 학습, 오답노트, 대결, 랭킹, 오늘의 문장 기능을 제공해요. 점검이 필요할 때는 미리 공지한 뒤 일시적으로 멈출 수 있어요.',
  },
  {
    heading: '제6조 (회원의 의무)',
    body: '회원은 다른 사람의 계정을 쓰거나, 부정한 방법으로 XP·랭킹을 올리거나, 다른 회원에게 불쾌감을 주는 행동을 하면 안 돼요.',
  },
  {
    heading: '제7조 (이용 제한)',
    body: '제6조를 어기면 XP 회수, 랭킹 제외, 일정 기간 이용 제한 같은 조치를 할 수 있어요. 조치 전에 사유를 알려드려요.',
  },
  {
    heading: '제8조 (게시물의 관리)',
    body: '회원이 만든 단어팩과 문의 내용에 대한 권리는 회원에게 있어요. 다만 서비스 운영에 필요한 범위에서 보관하고 표시할 수 있어요.',
  },
  {
    heading: '제9조 (탈퇴와 자격 상실)',
    body: '회원은 언제든 마이페이지에서 탈퇴할 수 있어요. 탈퇴하면 학습 기록, 오답노트, 내 단어팩, XP와 랭킹 정보가 모두 삭제되고 되돌릴 수 없어요.',
  },
  {
    heading: '제10조 (책임의 한계)',
    body: '천재지변이나 학교 계정 시스템 장애처럼 서비스가 어찌할 수 없는 이유로 생긴 문제에 대해서는 책임을 지지 않아요.',
  },
]

const privacyPolicy: TermsClause[] = [
  {
    heading: '제1조 (수집하는 항목)',
    body: '학교 계정에서 받은 이름, 학년·반·번호와 서비스 이용 중에 생기는 학습 기록, 오답 기록, XP, 대결 결과를 모아요.',
  },
  {
    heading: '제2조 (수집 목적)',
    body: '학습 기록과 랭킹을 보여주고, 오답노트와 대결 기능을 제공하고, 문의에 답변하기 위해 써요.',
  },
  {
    heading: '제3조 (보관 기간)',
    body: '회원으로 있는 동안 보관하고, 탈퇴하면 바로 삭제해요. 다만 법령에서 따로 정한 기간이 있으면 그만큼 보관해요.',
  },
  {
    heading: '제4조 (제3자 제공)',
    body: '회원 정보를 외부에 제공하지 않아요. 다만 소속 학교의 담당 선생님은 반 학생의 학습 현황을 볼 수 있어요.',
  },
  {
    heading: '제5조 (회원의 권리)',
    body: '회원은 언제든 자기 정보를 보고, 고치고, 삭제해 달라고 요청할 수 있어요. 랭킹 공개 설정은 마이페이지에서 직접 끌 수 있어요.',
  },
  {
    heading: '제6조 (안전 조치)',
    body: '정보는 암호화해 보관하고, 접근 권한을 가진 사람을 최소한으로 두고 기록을 남겨요.',
  },
  {
    heading: '제7조 (문의처)',
    body: '개인정보에 대해 궁금한 점은 마이페이지 > FAQ · 1:1 문의에서 보내 주시면 답변드려요.',
  },
]

export const termsDocs: TermsDoc[] = [
  {
    id: 'terms',
    label: '이용약관',
    title: '서비스 이용약관',
    version: 'v2',
    effectiveDate: '2026.09.01 시행',
    clauses: serviceTerms,
  },
  {
    id: 'privacy',
    label: '개인정보처리방침',
    title: '개인정보처리방침',
    version: 'v3',
    effectiveDate: '2026.09.01 시행',
    clauses: privacyPolicy,
  },
]

export const termsTabOptions = termsDocs.map((doc) => ({ id: doc.id, label: doc.label }))

export const findTermsDoc = (id: TermsDocId) =>
  termsDocs.find((doc) => doc.id === id) ?? termsDocs[0]
