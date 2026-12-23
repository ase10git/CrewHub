import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import Layout from './components/Layout'
import RequireAuth from './components/RequireAuth'
import ChatPage from './pages/ChatPage'
import DocumentDetailPage from './pages/DocumentDetailPage'
import DocumentFormPage from './pages/DocumentFormPage'
import DocumentListPage from './pages/DocumentListPage'
import GatheringDetailPage from './pages/GatheringDetailPage'
import GatheringFormPage from './pages/GatheringFormPage'
import GatheringListPage from './pages/GatheringListPage'
import GatheringManagePage from './pages/GatheringManagePage'
import LoginPage from './pages/LoginPage'
import MyApplicationsPage from './pages/MyApplicationsPage'
import MyDocumentsPage from './pages/MyDocumentsPage'
import MyGatheringsPage from './pages/MyGatheringsPage'
import ProfilePage from './pages/ProfilePage'
import SignupPage from './pages/SignupPage'
import UserProfilePage from './pages/UserProfilePage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/gatherings" replace />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="signup" element={<SignupPage />} />

          {/* 비로그인 허용: 모임 목록·상세 */}
          <Route path="gatherings" element={<GatheringListPage />} />

          <Route element={<RequireAuth />}>
            {/* /gatherings/new 는 :gatheringId 보다 먼저 선언한다 */}
            <Route path="gatherings/new" element={<GatheringFormPage />} />
            <Route path="gatherings/:gatheringId/edit" element={<GatheringFormPage />} />
            <Route path="gatherings/:gatheringId/manage" element={<GatheringManagePage />} />
            <Route path="gatherings/:gatheringId/documents" element={<DocumentListPage />} />
            <Route path="gatherings/:gatheringId/documents/new" element={<DocumentFormPage />} />
            <Route path="gatherings/:gatheringId/chat" element={<ChatPage />} />
            <Route path="documents/:documentId" element={<DocumentDetailPage />} />
            <Route path="documents/:documentId/edit" element={<DocumentFormPage />} />
            <Route path="users/:userId" element={<UserProfilePage />} />
            <Route path="me/gatherings" element={<MyGatheringsPage />} />
            <Route path="me/applications" element={<MyApplicationsPage />} />
            <Route path="me/documents" element={<MyDocumentsPage />} />
            <Route path="me/profile" element={<ProfilePage />} />
          </Route>
          <Route path="gatherings/:gatheringId" element={<GatheringDetailPage />} />

          <Route path="*" element={<p className="py-10 text-center text-slate-500">페이지를 찾을 수 없습니다.</p>} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
