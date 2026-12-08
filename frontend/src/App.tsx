import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import LoginPage from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'
import ChildrenPage from '@/pages/ChildrenPage'
import HomePage from '@/pages/HomePage'
import UnitWordsPage from '@/pages/learn/UnitWordsPage'
import WordLibraryPage from '@/pages/learn/WordLibraryPage'
import PhonicsPage from '@/pages/learn/PhonicsPage'
import BookPage from '@/pages/learn/BookPage'
import BookshelfPage from '@/pages/learn/BookshelfPage'
import SpeakingPage from '@/pages/practice/SpeakingPage'
import WordGamePage from '@/pages/games/WordGamePage'
import SpellingGamePage from '@/pages/games/SpellingGamePage'
import ParentReportPage from '@/pages/parent/ReportPage'
import ParentSettingsPage from '@/pages/parent/SettingsPage'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/" element={<RequireAuth><ChildrenPage /></RequireAuth>} />
      <Route path="/children" element={<RequireAuth><ChildrenPage /></RequireAuth>} />
      <Route path="/home" element={<RequireAuth><HomePage /></RequireAuth>} />
      <Route path="/learn/words" element={<RequireAuth><UnitWordsPage /></RequireAuth>} />
      <Route path="/library/words" element={<RequireAuth><WordLibraryPage /></RequireAuth>} />
      <Route path="/learn/phonics" element={<RequireAuth><PhonicsPage /></RequireAuth>} />
      <Route path="/learn/books" element={<RequireAuth><BookshelfPage /></RequireAuth>} />
      <Route path="/learn/book/:bookId" element={<RequireAuth><BookPage /></RequireAuth>} />
      <Route path="/practice/speaking" element={<RequireAuth><SpeakingPage /></RequireAuth>} />
      <Route path="/games/word" element={<RequireAuth><WordGamePage /></RequireAuth>} />
      <Route path="/games/spelling" element={<RequireAuth><SpellingGamePage /></RequireAuth>} />
      <Route path="/parent/report" element={<RequireAuth><ParentReportPage /></RequireAuth>} />
      <Route path="/parent/settings" element={<RequireAuth><ParentSettingsPage /></RequireAuth>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
