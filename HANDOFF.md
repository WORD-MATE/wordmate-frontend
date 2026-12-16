# WordMate Frontend API 연결 핸드오프

## 현재 상태

PR #80 (`feature/api-connect-core`)에서 API 인프라 + 주요 화면 연결 완료.

### 완성된 인프라 (`src/lib/`, `src/hooks/`)

- **`auth.ts`** — 쿠키 기반 세션 관리. `hasSession()` / `markSignedIn()` / `clearSession()`. 토큰은 JS에 보관하지 않고 `withCredentials: true`로 쿠키 전달
- **`api.ts`** — axios 인스턴스. `navigator.locks`로 탭 간 refresh 경쟁 방지, `hasSession()` 체크, `/auth/datagsm`·`/auth/logout` refresh 제외, `axios.isCancel` 처리, 인증 오류만 세션 클리어(5xx 유지)
- **`types.ts`** — OpenAPI 스펙(`/v3/api-docs`) 기반 전체 타입 (~400줄)
- **`services.ts`** — 전체 API 엔드포인트 (~300줄). `authApi`, `usersApi`, `homeApi`, `packsApi`, `wordsApi`, `rankingApi`, `morningApi`, `studyApi`, `wrongNotesApi`, `missionsApi`, `statsApi`, `recordsApi`, `battlesApi`, `friendsApi`, `badgesApi`, `notificationsApi`, `devicesApi`, `supportApi`, `policiesApi`, `classesApi`, `challengesApi`, `realtimeApi`, `reportsApi`
- **`queries.ts`** — React Query 훅. 쿼리키 팩토리 `qk`, 무한스크롤 훅, 뮤테이션 훅 (캐시 무효화 포함)
- **`AuthContext.tsx`** — `useAuth()` → `{ user, isLoggedIn, isLoading, login, logout }`
- **`ProtectedRoute.tsx`** — 인증 필요 라우트 가드

### 연결 완료된 화면

- Login (DataGSM OAuth + 쿠키)
- AppLayout (유저 데이터, 알림 뱃지)
- Home + 모든 하위 컴포넌트 (useHome, useAuth)
- WordPacks (usePackCategories, usePacks, useCreatePack)
- WordPackDetail (usePackDetail, useWords, useToggleFavorite)
- Ranking (useRanking, useMyRanking)
- WrongNotes (useWrongNotes, useGraduateWrongNotes)
- DailySentence + VocabularyCarousel + DailySidebar (useMorningToday, useMorningList)

## 남은 작업

### 1. MyPage 하위 화면들 (`src/pages/my-page/`)

| 화면                                       | 사용할 훅/서비스                      | 참고                                 |
| ------------------------------------------ | ------------------------------------- | ------------------------------------ |
| `MyPage.tsx`                               | `useAuth()`, `useMe()`                | `myPageData.ts` 목 데이터 제거       |
| `ProfileCard.tsx`                          | `useAuth()`                           | `profile`, `level` 목 → `user.level` |
| `BadgesPage.tsx`                           | `useBadges()` → `badgesApi.list()`    | `badgesData.ts` 목 제거              |
| `FriendsPage.tsx`                          | `useFriends()`, `useFriendRequests()` | `friendsData.ts` 목 제거             |
| `FriendProfilePage.tsx`                    | `usersApi.getUser(userId)`            | `friendProfileData.ts` 목 제거       |
| `AchievementsPage.tsx`                     | 아직 API 없음 — 목 유지               |                                      |
| `XpHistoryPage.tsx`                        | `useXpHistory()` → 무한스크롤         | `xpHistoryData.ts` 목 제거           |
| `LoginDevicesPage.tsx`                     | `useDevices()`, `useDeleteDevice()`   | `devicesData.ts` 목 제거             |
| `NoticesPage.tsx` / `NoticeDetailPage.tsx` | `useNotices()`, `supportApi.notice()` | `noticesData.ts` 목 제거             |
| `SupportPage.tsx`                          | `useFaqs()`, `useInquiries()`         | `supportData.ts` 목 제거             |
| `TermsPage.tsx`                            | `policiesApi.get(type)`               | `termsData.ts` 목 제거               |

### 2. Study Flow (`src/pages/study/`)

서버가 문항을 만드는 구조:

1. `StudySettingsPage.tsx` → `studyApi.start()` (`POST /study/sessions`)로 세션 생성 후 `?session=id`로 이동
2. `FlashcardStudyPage.tsx` → `studyApi.get(sessionId)` / `studyApi.answer()` / `studyApi.complete()`
3. `MultipleChoiceStudyPage.tsx` → 동일 패턴
4. `TypingStudyPage.tsx` → 동일 패턴
5. 결과 → `CompleteResult` 타입 사용

현재 `wordPackDetailData.ts`에서 `hasWordPackDetail`, `wordPackDetail`, `words`를 가져오는 부분을 `usePackDetail(packId)`, `useWords(packId)`로 교체 필요.
409 `STUDY_SESSION_EXISTS` 처리 필요 (이어서 풀기 / 새로 시작).

### 3. Battle Flow (`src/pages/battle/`)

| 화면                   | 서비스                                             | 참고                          |
| ---------------------- | -------------------------------------------------- | ----------------------------- |
| `BattlePage.tsx`       | `battlesApi.history()`                             | `battleData.ts` 목 제거       |
| `CreateRoomPage.tsx`   | `battlesApi.createRoom()`, `usePacks()`            | `createRoomData.ts` 목 제거   |
| `WaitingRoomPage.tsx`  | `battlesApi.getRoom(inviteCode)`                   | WebSocket 없으므로 폴링 or 목 |
| `LiveBattlePage.tsx`   | WebSocket 필요 — OpenAPI에 소켓 규격 없음, 목 유지 |                               |
| `BattleResultPage.tsx` | `battlesApi.result(battleId)`                      | `battleResultData.ts` 목 제거 |

### 4. StudyLog (`src/pages/study-log/`)

| 화면                    | 서비스                                                      |
| ----------------------- | ----------------------------------------------------------- |
| `StudyLogPage.tsx`      | `useRecords()`, `statsApi.summary()`, `statsApi.calendar()` |
| `SessionDetailPage.tsx` | `recordsApi.get(recordId)`                                  |
| `SummarySection.tsx`    | `statsApi.summary(period)`                                  |
| `LearningCalendar.tsx`  | `statsApi.calendar(year, month)`                            |
| `WeeklyChart.tsx`       | 서버에 주간 차트 API 없음 — calendar 데이터로 가공          |

### 5. 기타

- `DailyQuizPage.tsx` → `useCompleteMorningQuiz()` 뮤테이션 연결
- `SignUpTermsPage.tsx` → `usersApi.agreements()`, `usersApi.agreeAll()`
- `MaintenancePage.tsx` → `useAppStatus()`
- Admin 화면들 → 아직 admin API 엔드포인트 없을 수 있음

## 패턴 가이드

### 화면 연결 패턴

```tsx
// 1. 목 데이터 import 제거
// import { mockData } from './someData'

// 2. 훅 import
import { useSomeQuery } from '@/hooks/queries'

// 3. 컴포넌트에서 사용
const { data, isLoading } = useSomeQuery()

if (isLoading) {
  return (
    <div className="flex justify-center py-20">
      <div className="border-brand size-8 animate-spin rounded-full border-4 border-t-transparent" />
    </div>
  )
}
```

### 무한스크롤 패턴

```tsx
const { data, fetchNextPage, hasNextPage } = useInfiniteItems()
const items = data?.pages.flatMap((p) => p.items) ?? []

// "더 보기" 버튼 or Intersection Observer
{
  hasNextPage && <button onClick={() => fetchNextPage()}>더 보기</button>
}
```

### API 타입 → UI 타입 매핑

기존 UI 컴포넌트가 `*Data.ts`의 타입을 prop으로 받는 경우, 페이지 레벨에서 API 응답을 UI 타입으로 매핑:

```tsx
const words = useMemo(
  () =>
    (apiData?.pages.flatMap((p) => p.items) ?? []).map((w) => ({
      id: w.wordId,
      word: w.english,
      meaning: w.korean,
      // ... UI가 기대하는 형태로 변환
    })),
  [apiData],
)
```

## 서버 정보

- 개발 서버: `https://wordmate-dev.https.gsmsv.site/`
- Swagger: `https://wordmate-dev.https.gsmsv.site/swagger-ui/index.html`
- OpenAPI 스펙: `https://wordmate-dev.https.gsmsv.site/v3/api-docs`
- 상용 서버: `https://wordmate-api.https.gsmsv.site/`

## PR 의존성

이 작업은 `#75` (API 클라이언트 기반)과 `#77` (쿠키 전환)의 작업을 기반으로 합니다.
두 PR이 먼저 `dev`에 머지된 후 이 브랜치를 머지하는 게 맞습니다.
