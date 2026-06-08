import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Search, Calendar, Bell, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Sidebar from '../../components/ui/Sidebar';
import MobileSidebar from '../../components/ui/MobileSidebar';

const navItems = [
  { icon: <LayoutDashboard size={18} />, label: 'Главная', to: '/patient' },
  { icon: <Search size={18} />, label: 'Найти врача', to: '/patient/doctors' },
  { icon: <Calendar size={18} />, label: 'Мои записи', to: '/patient/appointments' },
  { icon: <Bell size={18} />, label: 'Уведомления', to: '/patient/notifications' },
  { icon: <User size={18} />, label: 'Профиль', to: '/patient/profile' },
];

export default function PatientLayout({ children }: { children: ReactNode }) {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut();
    navigate('/login');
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
