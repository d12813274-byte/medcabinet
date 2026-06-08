import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CurrencyProvider } from './contexts/CurrencyContext';
import { ToastProvider } from './contexts/ToastContext';
import ToastContainer from './components/ui/ToastContainer';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminLoginPage from './pages/AdminLoginPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminDoctors from './pages/admin/AdminDoctors';
import AdminAppointments from './pages/admin/AdminAppointments';
import AdminReports from './pages/admin/AdminReports';
import AdminSettings from './pages/admin/AdminSettings';

import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorSchedule from './pages/doctor/DoctorSchedule';
import DoctorPatients from './pages/doctor/DoctorPatients';
import DoctorProfile from './pages/doctor/DoctorProfile';

import PatientDashboard from './pages/patient/PatientDashboard';
import PatientDoctors from './pages/patient/PatientDoctors';
import PatientAppointments from './pages/patient/PatientAppointments';
import PatientNotifications from './pages/patient/PatientNotifications';
import PatientProfile from './pages/patient/PatientProfile';

function DashboardRedirect() {
  const { user, profile, isAdminLocal } = useAuth();
  if (isAdminLocal) return <Navigate to="/admin" replace />;
  if (!user) return <Navigate to="/login" replace />;
  if (profile?.role === 'doctor') return <Navigate to="/doctor" replace />;
  if (profile?.role === 'patient') return <Navigate to="/patient" replace />;
  return <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { user, profile, loading, isAdminLocal } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0f1e] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-2 border-[#00d4aa] border-t-transparent animate-spin" />
          <div className="text-white/40 text-sm">Загрузка...</div>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={!user && !isAdminLocal ? <LoginPage /> : <Navigate to="/dashboard" replace />} />
      <Route path="/register" element={!user && !isAdminLocal ? <RegisterPage /> : <Navigate to="/dashboard" replace />} />
      <Route path="/admin-login" element={isAdminLocal ? <Navigate to="/admin" replace /> : <AdminLoginPage />} />

      <Route path="/admin" element={isAdminLocal ? <AdminDashboard /> : <Navigate to="/admin-login" replace />} />
      <Route path="/admin/doctors" element={isAdminLocal ? <AdminDoctors /> : <Navigate to="/admin-login" replace />} />
      <Route path="/admin/appointments" element={isAdminLocal ? <AdminAppointments /> : <Navigate to="/admin-login" replace />} />
      <Route path="/admin/reports" element={isAdminLocal ? <AdminReports /> : <Navigate to="/admin-login" replace />} />
      <Route path="/admin/settings" element={isAdminLocal ? <AdminSettings /> : <Navigate to="/admin-login" replace />} />

      <Route path="/doctor" element={user && profile?.role === 'doctor' ? <DoctorDashboard /> : <Navigate to="/dashboard" replace />} />
      <Route path="/doctor/schedule" element={user && profile?.role === 'doctor' ? <DoctorSchedule /> : <Navigate to="/dashboard" replace />} />
      <Route path="/doctor/patients" element={user && profile?.role === 'doctor' ? <DoctorPatients /> : <Navigate to="/dashboard" replace />} />
      <Route path="/doctor/profile" element={user && profile?.role === 'doctor' ? <DoctorProfile /> : <Navigate to="/dashboard" replace />} />

      <Route path="/patient" element={user && profile?.role === 'patient' ? <PatientDashboard /> : <Navigate to="/dashboard" replace />} />
      <Route path="/patient/doctors" element={user && profile?.role === 'patient' ? <PatientDoctors /> : <Navigate to="/dashboard" replace />} />
      <Route path="/patient/appointments" element={user && profile?.role === 'patient' ? <PatientAppointments /> : <Navigate to="/dashboard" replace />} />
      <Route path="/patient/notifications" element={user && profile?.role === 'patient' ? <PatientNotifications /> : <Navigate to="/dashboard" replace />} />
      <Route path="/patient/profile" element={user && profile?.role === 'patient' ? <PatientProfile /> : <Navigate to="/dashboard" replace />} />

      <Route path="/dashboard" element={<DashboardRedirect />} />
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CurrencyProvider>
          <ToastProvider>
            <AppRoutes />
            <ToastContainer />
          </ToastProvider>
        </CurrencyProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
