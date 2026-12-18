import { Route, Routes } from 'react-router-dom'
import AppLayout from '@/components/layout/AppLayout'
import ProtectedRoute from '@/components/layout/ProtectedRoute'
import AuthCallbackPage from '@/pages/auth/AuthCallbackPage'
import LoginPage from '@/pages/auth/LoginPage'
import SignUpTermsPage from '@/pages/auth/SignUpTermsPage'
import BattlePage from '@/pages/battle/BattlePage'
import CreateRoomPage from '@/pages/battle/CreateRoomPage'
import BattleResultPage from '@/pages/battle/BattleResultPage'
import RankingPage from '@/pages/ranking/RankingPage'
import DailySentencePage from '@/pages/daily/DailySentencePage'
import DailyQuizPage from '@/pages/daily/DailyQuizPage'
import WrongNotesPage from '@/pages/wrong-notes/WrongNotesPage'
import LiveBattlePage from '@/pages/battle/LiveBattlePage'
import WaitingRoomPage from '@/pages/battle/WaitingRoomPage'
import HomePage from '@/pages/home/HomePage'
import FlashcardStudyPage from '@/pages/study/flashcards/FlashcardStudyPage'
import MultipleChoiceStudyPage from '@/pages/study/multiple-choice/MultipleChoiceStudyPage'
import StudySettingsPage from '@/pages/study/StudySettingsPage'
import TypingStudyPage from '@/pages/study/typing/TypingStudyPage'
import WordPackDetailPage from '@/pages/word-packs/WordPackDetailPage'
import AchievementsPage from '@/pages/my-page/AchievementsPage'
import BadgesPage from '@/pages/my-page/BadgesPage'
import FriendProfilePage from '@/pages/my-page/FriendProfilePage'
import FriendsPage from '@/pages/my-page/FriendsPage'
import LoginDevicesPage from '@/pages/my-page/LoginDevicesPage'
import MyPage from '@/pages/my-page/MyPage'
import NoticeDetailPage from '@/pages/my-page/NoticeDetailPage'
import NoticesPage from '@/pages/my-page/NoticesPage'
import SupportPage from '@/pages/my-page/SupportPage'
import TermsPage from '@/pages/my-page/TermsPage'
import XpHistoryPage from '@/pages/my-page/XpHistoryPage'
import SessionDetailPage from '@/pages/study-log/SessionDetailPage'
import StudyLogPage from '@/pages/study-log/StudyLogPage'
import WordPacksPage from '@/pages/word-packs/WordPacksPage'
import MaintenancePage from '@/pages/maintenance/MaintenancePage'
import AdminLayout from '@/pages/admin/AdminLayout'
import AdminHomePage from '@/pages/admin/AdminHomePage'
import AdminUsersPage from '@/pages/admin/AdminUsersPage'
import AdminUserDetailPage from '@/pages/admin/AdminUserDetailPage'
import AdminReportsPage from '@/pages/admin/AdminReportsPage'
import AdminInquiriesPage from '@/pages/admin/AdminInquiriesPage'
import AdminMorningPage from '@/pages/admin/AdminMorningPage'
import AdminForbiddenWordsPage from '@/pages/admin/AdminForbiddenWordsPage'
import AdminNoticesPage from '@/pages/admin/AdminNoticesPage'
import AdminSeasonsPage from '@/pages/admin/AdminSeasonsPage'
import AdminSystemPage from '@/pages/admin/AdminSystemPage'
import { paths } from '@/routes/paths'

export default function App() {
  return (
    <Routes>
      <Route path={paths.login} element={<LoginPage />} />
      <Route path={paths.authCallback} element={<AuthCallbackPage />} />
      <Route path={paths.signUpTerms} element={<SignUpTermsPage />} />
      <Route path={paths.maintenance} element={<MaintenancePage />} />

      <Route element={<ProtectedRoute />}>
        <Route path={paths.battleWaitingRoom} element={<WaitingRoomPage />} />
        <Route path={paths.battleLive} element={<LiveBattlePage />} />
        <Route path={paths.battleResult} element={<BattleResultPage />} />
        <Route path={paths.flashcardStudy} element={<FlashcardStudyPage />} />
        <Route path={paths.multipleChoiceStudy} element={<MultipleChoiceStudyPage />} />
        <Route path={paths.typingStudy} element={<TypingStudyPage />} />
        <Route path={paths.todaySentenceQuiz} element={<DailyQuizPage />} />

        <Route element={<AdminLayout />}>
          <Route path={paths.admin} element={<AdminHomePage />} />
          <Route path={paths.adminUsers} element={<AdminUsersPage />} />
          <Route path={paths.adminUserDetail} element={<AdminUserDetailPage />} />
          <Route path={paths.adminReports} element={<AdminReportsPage />} />
          <Route path={paths.adminInquiries} element={<AdminInquiriesPage />} />
          <Route path={paths.adminMorning} element={<AdminMorningPage />} />
          <Route path={paths.adminForbiddenWords} element={<AdminForbiddenWordsPage />} />
          <Route path={paths.adminNotices} element={<AdminNoticesPage />} />
          <Route path={paths.adminSeasons} element={<AdminSeasonsPage />} />
          <Route path={paths.adminSystem} element={<AdminSystemPage />} />
        </Route>

        <Route element={<AppLayout />}>
          <Route path={paths.home} element={<HomePage />} />
          <Route path={paths.wordPacks} element={<WordPacksPage />} />
          <Route path={paths.wordPackDetail} element={<WordPackDetailPage />} />
          <Route path={paths.studySettings} element={<StudySettingsPage />} />
          <Route path={paths.battle} element={<BattlePage />} />
          <Route path={paths.battleCreateRoom} element={<CreateRoomPage />} />
          <Route path={paths.ranking} element={<RankingPage />} />
          <Route path={paths.wrongNotes} element={<WrongNotesPage />} />
          <Route path={paths.todaySentence} element={<DailySentencePage />} />
          <Route path={paths.studyLog} element={<StudyLogPage />} />
          <Route path={paths.studyLogSession} element={<SessionDetailPage />} />
          <Route path={paths.myPage} element={<MyPage />} />
          <Route path={paths.badges} element={<BadgesPage />} />
          <Route path={paths.friends} element={<FriendsPage />} />
          <Route path={paths.friendProfile} element={<FriendProfilePage />} />
          <Route path={paths.achievements} element={<AchievementsPage />} />
          <Route path={paths.xpHistory} element={<XpHistoryPage />} />
          <Route path={paths.notices} element={<NoticesPage />} />
          <Route path={paths.noticeDetail} element={<NoticeDetailPage />} />
          <Route path={paths.support} element={<SupportPage />} />
          <Route path={paths.terms} element={<TermsPage />} />
          <Route path={paths.loginDevices} element={<LoginDevicesPage />} />
          <Route path="*" />
        </Route>
      </Route>
    </Routes>
  )
}
