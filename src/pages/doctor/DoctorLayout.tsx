import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Calendar, Users, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import Sidebar from '../../components/ui/Sidebar';
import MobileSidebar from '../../components/ui/MobileSidebar';

const navItems = [
  { icon: <LayoutDashboard size={18} />, label: 'Обзор', to: '/doctor' },
  { icon: <Calendar size={18} />, label: 'Расписание', to: '/doctor/schedule' },
  { icon: <Users size={18} />, label: 'Пациенты', to: '/doctor/patients' },
  { icon: <User size={18} />, label: 'Профиль', to: '/doctor/profile' },
];

export default function DoctorLayout({ children }: { children: ReactNode }) {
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
