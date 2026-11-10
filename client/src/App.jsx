import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import {
  Bell, FlaskConical, Trophy, MessagesSquare, User,
  LayoutDashboard, Users, ClipboardList, FileText, Send, Inbox,
} from 'lucide-react'
import ProtectedRoute from './components/ProtectedRoute'
import DashboardLayout from './components/layout/DashboardLayout'
import Spinner from './components/ui/Spinner'

// Public
const Landing = lazy(() => import('./pages/Landing'))
const Register = lazy(() => import('./pages/Register'))
const Login = lazy(() => import('./pages/Login'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const NotFound = lazy(() => import('./pages/NotFound'))

// Student
const Notices = lazy(() => import('./pages/student/Notices'))
const Recruitment = lazy(() => import('./pages/student/Recruitment'))
const Result = lazy(() => import('./pages/student/Result'))
const Board = lazy(() => import('./pages/student/Board'))
const Profile = lazy(() => import('./pages/student/Profile'))

// Admin
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'))
const Overview = lazy(() => import('./pages/admin/Overview'))
const ManageStudents = lazy(() => import('./pages/admin/ManageStudents'))
const Tasks = lazy(() => import('./pages/admin/Tasks'))
const Submissions = lazy(() => import('./pages/admin/Submissions'))
const Results = lazy(() => import('./pages/admin/Results'))
const AdminNotifications = lazy(() => import('./pages/admin/AdminNotifications'))
const AdminMessages = lazy(() => import('./pages/admin/AdminMessages'))

const studentNav = [
  { to: '/dashboard', label: 'Notices', icon: Bell },
  { to: '/dashboard/recruitment', label: 'Recruitment test', icon: FlaskConical },
  { to: '/dashboard/result', label: 'Result', icon: Trophy },
  { to: '/dashboard/board', label: 'Message board', icon: MessagesSquare },
  { to: '/dashboard/profile', label: 'Profile', icon: User },
]

const adminNav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/tasks', label: 'Tasks & questions', icon: ClipboardList },
  { to: '/admin/submissions', label: 'Submissions', icon: FileText },
  { to: '/admin/results', label: 'Results', icon: Trophy },
  { to: '/admin/notifications', label: 'Notifications', icon: Send },
  { to: '/admin/messages', label: 'Message board', icon: Inbox },
]

export default function App() {
  return (
    <Suspense fallback={<Spinner full />}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="student">
              <DashboardLayout nav={studentNav} loginPath="/login" />
            </ProtectedRoute>
          }
        >
          <Route index element={<Notices />} />
          <Route path="recruitment" element={<Recruitment />} />
          <Route path="result" element={<Result />} />
          <Route path="board" element={<Board />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <DashboardLayout nav={adminNav} loginPath="/admin/login" />
            </ProtectedRoute>
          }
        >
          <Route index element={<Overview />} />
          <Route path="students" element={<ManageStudents />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="submissions" element={<Submissions />} />
          <Route path="results" element={<Results />} />
          <Route path="notifications" element={<AdminNotifications />} />
          <Route path="messages" element={<AdminMessages />} />
        </Route>

        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </Suspense>
  )
}
