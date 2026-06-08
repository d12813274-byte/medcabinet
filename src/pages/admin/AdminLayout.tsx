import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Calendar, BarChart3, Settings } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Sidebar from '../../components/ui/Sidebar';
import MobileSidebar from '../../components/ui/MobileSidebar';

const navItems = [
  { icon: <LayoutDashboard size={18} />, label: 'Обзор', to: '/admin' },
  { icon: <Users size={18} />, label: 'Врачи', to: '/admin/doctors' },
  { icon: <Calendar size={18} />, label: 'Записи', to: '/admin/appointments' },
  { icon: <BarChart3 size={18} />, label: 'Отчёты', to: '/admin/reports' },
  { icon: <Settings size={18} />, label: 'Настройки', to: '/admin/settings' },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { adminLogout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    adminLogout();
    navigate('/admin-login');
  }

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white">
      <div className="hidden md:block">
        <Sidebar items={navItems} onLogout={handleLogout} />
      </div>
      <MobileSidebar items={navItems} onLogout={handleLogout} />
      <main className="md:ml-64 pt-14 md:pt-0 min-h-screen">
        {children}
      </main>
    </div>
  );
}
