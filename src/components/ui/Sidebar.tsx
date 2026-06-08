import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LogOut, Activity } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface NavItem {
  icon: ReactNode;
  label: string;
  to: string;
}

interface SidebarProps {
  items: NavItem[];
  onLogout: () => void;
}

export default function Sidebar({ items, onLogout }: SidebarProps) {
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-[#080c18] border-r border-white/5 flex flex-col z-40 shadow-2xl">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-6 border-b border-white/5">
        <div className="w-9 h-9 rounded-xl bg-[#00d4aa]/20 flex items-center justify-center">
          <Activity size={20} className="text-[#00d4aa]" />
        </div>
        <div>
          <div className="font-bold text-white text-sm leading-none">МедКабинет</div>
          <div className="text-[#00d4aa] text-xs font-semibold mt-0.5">Pro</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
        {items.map(item => {
          const active = location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to));
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-sm font-medium
                ${active
                  ? 'bg-[#00d4aa]/15 text-[#00d4aa] border border-[#00d4aa]/20'
                  : 'text-white/50 hover:text-white hover:bg-white/5'}`}
            >
              <span className={active ? 'text-[#00d4aa]' : 'text-white/40'}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 pb-6">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white/40 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut size={18} />
          Выйти
        </button>
      </div>
    </aside>
  );
}
