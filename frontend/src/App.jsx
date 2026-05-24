import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';

import LandingPage      from './pages/LandingPage';
import Login            from './pages/auth/Login';
import Register         from './pages/auth/Register';
import StudentDashboard from './pages/student/StudentDashboard';
import PorterInbox      from './pages/porter/PorterInbox';
import HeadPorterReview from './pages/headPorter/HeadPorterReview';
import StaffDashboard   from './pages/staff/StaffDashboard';
import HodReview        from './pages/hod/HodReview';
import AdminDashboard   from './pages/superAdmin/AdminDashboard';

function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!allowedRoles.includes(user.role)) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/"         element={<LandingPage />} />
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/student/*" element={
        <ProtectedRoute allowedRoles={['student']}>
          <StudentDashboard />
        </ProtectedRoute>
      }/>
      <Route path="/porter/*" element={
        <ProtectedRoute allowedRoles={['porter']}>
          <PorterInbox />
        </ProtectedRoute>
      }/>
      <Route path="/head-porter/*" element={
        <ProtectedRoute allowedRoles={['head_porter']}>
          <HeadPorterReview />
        </ProtectedRoute>
      }/>
      <Route path="/staff/*" element={
        <ProtectedRoute allowedRoles={['staff']}>
          <StaffDashboard />
        </ProtectedRoute>
      }/>
      <Route path="/hod/*" element={
        <ProtectedRoute allowedRoles={['hod']}>
          <HodReview />
        </ProtectedRoute>
      }/>
      <Route path="/admin/*" element={
        <ProtectedRoute allowedRoles={['super_admin']}>
          <AdminDashboard />
        </ProtectedRoute>
      }/>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
